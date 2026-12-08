#!/usr/bin/env node
/**
 * Cosmic UI CLI.
 *
 * Zero dependencies on purpose: this runs through `npx` in someone else's
 * project, often driven by an AI agent, so install time and supply-chain
 * surface both matter more than the convenience of an argument parser.
 */
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { renderGuide } from "./guide.js";
import { compilePreset } from "./preset.js";
import { findTailwind, importPath, inspectProject, planTailwind, readDependencies } from "./project.js";

const REGISTRY = process.env.COSMIC_UI_REGISTRY ?? "https://cosmic-ui.com/r";
/** Styles published since the registry was built, and designs people shared. Next to the registry. */
const API = process.env.COSMIC_UI_API ?? new URL("../api", `${REGISTRY}/`).href;
const CONFIG_FILE = "cosmic.json";
const THEME_CSS = "cosmic-ui.css";
const PRESET_CSS = "cosmic-preset.css";
const BASE_CSS = "cosmic-base.css";
const GUIDE_FILE = "COSMIC.md";
const PRESET_MODULE = "ui/preset.ts";
/** What cosmic-base.css imports. */
const PAGE_PACKAGES = ["tw-animate-css", "@fontsource/orbitron"];
/** Installed along with other components, and of no use by themselves. */
const HELPERS = ["frame", "portal", "presence", "preset"];

const c = {
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
};

function fail(message, hint) {
  console.error(`${c.red("error")} ${message}`);
  if (hint) console.error(c.dim(hint));
  process.exit(1);
}

/** Null when there is nothing there. Anything else is tried again before giving up. */
async function get(url) {
  for (let attempt = 1; ; attempt++) {
    let problem;
    try {
      const res = await fetch(url);
      if (res.ok) return res;
      if (res.status === 404) return null;
      problem = `${url} responded ${res.status}`;
    } catch (cause) {
      problem = `could not reach ${url} (${cause?.cause?.code ?? cause?.message})`;
    }
    if (attempt === 4) fail(problem, "Check the connection and run this again.");
    await new Promise((done) => setTimeout(done, 400 * attempt));
  }
}

const getJson = async (url) => (await get(url))?.json() ?? null;

/** Once, and null for anything but an answer. */
async function maybeJson(url) {
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

async function getText(name) {
  const res = await get(`${REGISTRY}/${name}`);
  if (!res) fail(`this registry has no ${name}`);
  return res.text();
}

// ---------------------------------------------------------------- config

async function readConfig(cwd) {
  const path = join(cwd, CONFIG_FILE);
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (cause) {
    fail(`${CONFIG_FILE} is not valid JSON`, cause?.message);
  }
}

async function requireConfig(cwd) {
  const config = await readConfig(cwd);
  if (!config) {
    fail(
      `no ${CONFIG_FILE} found in ${cwd}`,
      "Run `npx @left4code/cosmic-ui-cli init` first.",
    );
  }
  return config;
}

/** Guess the framework from what the project already depends on. */
async function detectFramework(cwd) {
  const pkgPath = join(cwd, "package.json");
  if (!existsSync(pkgPath)) return null;
  try {
    const pkg = JSON.parse(await readFile(pkgPath, "utf8"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    if (deps.vue) return "vue";
    if (deps.react) return "react";
  } catch {
    // A malformed package.json is the user's problem, not a reason to crash.
  }
  return null;
}

function detectPackageManager(cwd) {
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(cwd, "yarn.lock"))) return "yarn";
  if (existsSync(join(cwd, "bun.lockb"))) return "bun";
  return "npm";
}

function installArgs(pm, packages) {
  if (pm === "yarn") return ["add", ...packages];
  if (pm === "bun") return ["add", ...packages];
  return ["install", ...packages];
}

function run(cmd, args, cwd) {
  return new Promise((done) => {
    const child = spawn(cmd, args, { cwd, stdio: "inherit", shell: false });
    child.on("close", (code) => done(code === 0));
    child.on("error", () => done(false));
  });
}

// ---------------------------------------------------------------- resolve

/**
 * Walk registryDependencies so asking for one component brings everything it
 * imports. Without this, `add dialog` writes a file that imports four modules
 * the project does not have, and the build breaks with no clue why.
 */
async function resolve_(framework, names, seen = new Map()) {
  for (const name of names) {
    if (seen.has(name)) continue;
    const item = await getJson(`${REGISTRY}/${framework}/${name}.json`);
    if (!item) {
      fail(
        `unknown component "${name}" for ${framework}`,
        "Run `npx @left4code/cosmic-ui-cli list` to see what exists.",
      );
    }
    seen.set(name, item);
    await resolve_(framework, item.registryDependencies ?? [], seen);
  }
  return seen;
}

// ---------------------------------------------------------------- presets

async function readPreset(cwd, file) {
  const path = resolve(cwd, file);
  if (!existsSync(path)) fail(`no file at ${file}`, "Export one from https://cosmic-ui.com");
  let preset;
  try {
    preset = JSON.parse(await readFile(path, "utf8"));
  } catch (cause) {
    fail(`${file} is not valid JSON`, cause?.message);
  }
  if (!preset?.parts || typeof preset.parts !== "object") {
    fail(`${file} is not a Cosmic UI preset`, "Export one from https://cosmic-ui.com");
  }
  return preset;
}

/** Make cosmic-ui.css pull in another file. @import only counts at the very top. */
async function linkCss(themePath, file) {
  if (!existsSync(themePath)) return false;
  const css = await readFile(themePath, "utf8");
  if (!css.includes(file)) await writeFile(themePath, `@import "./${file}";\n${css}`);
  return true;
}

/** The rules for reading a preset, and the preset read by them. */
async function loadPreset(preset) {
  const schema = await getJson(`${REGISTRY}/presets.json`);
  if (!schema) fail("this registry has no preset support yet");
  try {
    return compilePreset(preset, schema);
  } catch (cause) {
    fail(cause.message, "Open it in the editor at https://cosmic-ui.com and export it again.");
  }
}

/** The first version of the renderer that can keep fractions of a pixel. */
const PRECISE_RENDERER = "1.0.8";

async function rendererVersion(cwd) {
  const path = join(cwd, "node_modules/@left4code/svg-renderer/package.json");
  return existsSync(path) ? JSON.parse(await readFile(path, "utf8")).version : null;
}

function olderThan(version, than) {
  const [a, b] = [version, than].map((v) => v.split(".").map((n) => parseInt(n, 10) || 0));
  const i = a.findIndex((n, k) => n !== b[k]);
  return i !== -1 && a[i] < b[i];
}

/** All source of an installed component, or null. A Vue one may be a directory. */
async function installedSource(componentsDir, framework, name) {
  const file = join(componentsDir, "ui", `${name}.${framework === "vue" ? "vue" : "tsx"}`);
  if (existsSync(file)) return readFile(file, "utf8");
  const dir = join(componentsDir, "ui", name);
  if (!existsSync(dir)) return null;
  const files = await readdir(dir);
  return (await Promise.all(files.map((f) => readFile(join(dir, f), "utf8")))).join("\n");
}

/**
 * Write the two generated files the components read: frame outlines and CSS
 * variables. Component files are never touched, so applying a new version of a
 * preset keeps whatever the project changed in them.
 */
async function applyPreset(cwd, config, framework, { frames, css, font, components, unknown }, quiet) {
  const componentsDir = resolve(cwd, config.componentsDir);
  const cssDir = join(componentsDir, "..");

  const modulePath = join(componentsDir, PRESET_MODULE);
  await mkdir(dirname(modulePath), { recursive: true });
  await writeFile(
    modulePath,
    `// Generated by \`cosmic-ui apply\`. Edit the preset and apply it again instead.
import type { Paths } from "@left4code/svg-renderer";

export const presetFrames = ${JSON.stringify(frames, null, 2)} as Record<string, Paths>;
`,
  );
  if (!quiet) console.log(`${c.green("write  ")} ${relative(cwd, modulePath)} ${c.dim("(frames)")}`);

  const cssPath = join(cssDir, PRESET_CSS);
  // A page with a design of its own has its own font too.
  const imports = existsSync(join(cssDir, BASE_CSS)) ? (font?.imports ?? []) : [];
  await writeFile(
    cssPath,
    `/* Generated by \`cosmic-ui apply\`. Edit the preset and apply it again instead. */\n${imports
      .map((file) => `@import "${file}";\n`)
      .join("")}${css}\n`,
  );
  if (!quiet) console.log(`${c.green("write  ")} ${relative(cwd, cssPath)} ${c.dim("(sizes and colors)")}`);

  if (!(await linkCss(join(cssDir, THEME_CSS), PRESET_CSS))) {
    console.log(
      `\nImport it from the CSS file that has @import "tailwindcss":\n  @import "./${PRESET_CSS}";`,
    );
  }
  if (unknown.length) {
    console.log(`\nNot covered by this version, left out: ${unknown.join(", ")}`);
  }
  // `use` installs it along with everything else.
  if (imports.length && !quiet && !(await readDependencies(cwd))?.[font.package]) {
    const pm = detectPackageManager(cwd);
    console.log(`\nThis preset uses another font, ${font.name}. Install it:`);
    console.log(c.dim(`  ${pm} ${installArgs(pm, [font.package]).join(" ")}`));
  }

  // Older ones draw it all the same, but with every point on a whole pixel.
  const renderer = await rendererVersion(cwd);
  if (renderer && olderThan(renderer, PRECISE_RENDERER) && JSON.stringify(frames).includes('"precise":true')) {
    console.log(`\nUpdate @left4code/svg-renderer (you have ${renderer}) for slanted lines at their exact angle:`);
    console.log(c.dim(`  ${detectPackageManager(cwd)} ${installArgs(detectPackageManager(cwd), [`@left4code/svg-renderer@latest`]).join(" ")}`));
  }

  const missing = [];
  const outdated = [];
  // Button too: triggers and close buttons are built on it.
  for (const name of new Set([...components, "button"])) {
    const source = await installedSource(componentsDir, framework, name);
    if (source === null) {
      if (components.includes(name)) missing.push(name);
    }
    // Copied in before presets existed, it would ignore all of this without a
    // sign of why.
    else if (!source.includes("presetFrames")) outdated.push(name);
  }
  if (missing.length) {
    console.log(`\nNot installed yet: ${missing.join(", ")}`);
    console.log(c.dim(`Run: npx @left4code/cosmic-ui-cli add ${missing.join(" ")}`));
  }
  if (outdated.length) {
    console.log(
      `\n${c.red("These were installed before presets existed and will ignore this one:")} ${outdated.join(", ")}`,
    );
    console.log(
      c.dim(
        `Replace them (this discards your edits to them):\n  npx @left4code/cosmic-ui-cli add ${outdated.join(" ")} --overwrite`,
      ),
    );
  }
}

// ---------------------------------------------------------------- commands

async function cmdApply(cwd, files, flags) {
  const config = await requireConfig(cwd);
  if (files.length !== 1) {
    fail("expected one preset file", "Usage: cosmic-ui apply <preset.json>");
  }
  const framework = flags.framework ?? config.framework ?? "react";
  await applyPreset(cwd, config, framework, await loadPreset(await readPreset(cwd, files[0])));
}

async function cmdInit(cwd, flags) {
  const existing = await readConfig(cwd);
  if (existing && !flags.force) {
    fail(
      `${CONFIG_FILE} already exists`,
      "Pass --force to overwrite it.",
    );
  }

  const framework =
    flags.framework ?? (await detectFramework(cwd)) ?? "react";
  if (!["react", "vue"].includes(framework)) {
    fail(`unsupported framework "${framework}"`, "Use react or vue.");
  }

  const config = {
    framework,
    componentsDir: flags.dir ?? "src/components",
    alias: flags.alias ?? "@/components",
  };

  await writeFile(
    join(cwd, CONFIG_FILE),
    JSON.stringify(config, null, 2) + "\n",
  );
  console.log(`${c.green("created")} ${CONFIG_FILE} ${c.dim(`(${framework})`)}`);

  // The tokens are what make components look like Cosmic UI rather than
  // unstyled boxes, so write them out as part of init instead of leaving it
  // to a docs step people skip.
  const themeRes = await get(`${REGISTRY}/theme.css`);
  if (themeRes) {
    const themePath = join(cwd, config.componentsDir, "..", THEME_CSS);
    await mkdir(dirname(themePath), { recursive: true });
    await writeFile(themePath, await themeRes.text());
    // Re-running init on a project with a preset must not unhook it.
    if (existsSync(join(dirname(themePath), PRESET_CSS))) await linkCss(themePath, PRESET_CSS);
    console.log(
      `${c.green("created")} ${relative(cwd, themePath)} ${c.dim("(design tokens)")}`,
    );
    console.log(
      c.dim(
        `\nImport it from the CSS file that has @import "tailwindcss":\n  @import "./cosmic-ui.css";`,
      ),
    );
  }

  console.log(
    c.dim(`\nNext: npx @left4code/cosmic-ui-cli add button`),
  );
}

function relative(cwd, path) {
  return path.startsWith(cwd) ? path.slice(cwd.length + 1) : path;
}

/** Fit a file to the project: how it imports others, and where it runs. */
function localize(content, target, config) {
  const alias = config.alias === undefined ? "@/components" : config.alias;
  const componentsDir = config.componentsDir;
  const imports =
    alias === null
      ? content.replace(/(["'])@\/components\/([^"']+)\1/g, (_, q, to) => q + importPath(dirname(target), join(componentsDir, to)) + q)
      : content.replaceAll("@/components/", `${alias}/`);
  return config.client && target.endsWith(".tsx") ? `"use client";\n\n${imports}` : imports;
}

/** Write components and what they need. Files that are there stay, unless `overwrite`. */
async function writeItems(cwd, config, items, requested, { overwrite, quiet }) {
  const packages = new Set();
  let written = 0;
  let skipped = 0;

  for (const item of items.values()) {
    for (const file of item.files) {
      const path = join(config.componentsDir, file.path);
      const target = resolve(cwd, path);

      // The preset module belongs to `apply`. Even --overwrite leaves it alone,
      // or refreshing one component would wipe the project's frames.
      const keep = file.path === PRESET_MODULE || !overwrite;
      if (existsSync(target) && keep) {
        if (!quiet) console.log(`${c.dim("skip   ")} ${path} ${c.dim("(exists)")}`);
        skipped++;
        continue;
      }
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, localize(file.content, path, config));
      if (!quiet) {
        console.log(
          `${c.green("write  ")} ${path}` +
            (requested.has(item.name) ? "" : c.dim(`  (needed by another component)`)),
        );
      }
      written++;
    }
    for (const dep of item.dependencies ?? []) packages.add(dep);
  }
  return { packages, written, skipped };
}

async function installPackages(cwd, names, flags) {
  const packages = [...names].sort();
  if (!packages.length) return;
  const pm = detectPackageManager(cwd);
  const command = `${pm} ${installArgs(pm, packages).join(" ")}`;

  if (flags.noInstall) {
    console.log(`\nInstall these yourself:\n  ${command}`);
    return;
  }
  if (!flags.yes && !(await confirm(`\nInstall ${packages.length} package(s) with ${pm}?`))) {
    console.log(`\nSkipped. Run it later:\n  ${command}`);
    return;
  }
  console.log(c.dim(`\n${command}\n`));
  if (!(await run(pm, installArgs(pm, packages), cwd))) {
    fail("dependency install failed", `Run it yourself: ${command}`);
  }
}

async function cmdAdd(cwd, names, flags) {
  const config = await requireConfig(cwd);
  const framework = flags.framework ?? config.framework ?? "react";

  // Worked out up front, so anything wrong with it stops things before any write.
  const preset = flags.preset ? await loadPreset(await readPreset(cwd, flags.preset)) : null;
  if (preset && names.length === 0) names = [...preset.components];

  if (names.length === 0 && !flags.all) {
    fail("nothing to add", "Usage: cosmic-ui add <component...>  (or --all)");
  }

  if (flags.all) {
    const index = await getJson(`${REGISTRY}/index.json`);
    names = index.items
      .filter((i) => i.framework === framework)
      .map((i) => i.name);
  }

  const items = await resolve_(framework, names);
  const { packages, written, skipped } = await writeItems(cwd, config, items, new Set(names), {
    overwrite: flags.overwrite,
  });

  console.log(
    `\n${written} file(s) written` + (skipped ? `, ${skipped} skipped` : ""),
  );
  if (skipped && !flags.overwrite) {
    console.log(c.dim("Pass --overwrite to replace existing files."));
  }

  if (preset) {
    console.log("");
    await applyPreset(cwd, config, framework, preset);
  }
  if (existsSync(join(cwd, GUIDE_FILE))) await writeGuide(cwd, config);
  await installPackages(cwd, packages, flags);
}

// -------------------------------------------------------------------- use

/**
 * A design by name, a code from the site, or a preset file. "default" is no
 * design at all: the plain look the components ship with.
 */
async function loadDesign(cwd, name) {
  if (name === "default") return { label: null, preset: { version: 1, name, parts: {} } };
  if (name.endsWith(".json")) {
    const preset = await readPreset(cwd, name);
    return { label: preset.name ?? null, preset };
  }
  // Built in, then published later, then a code for a set picked on the site. A
  // server that is down is no reason to fail when a file has it.
  const found = /^[\w-]+$/.test(name)
    ? ((await maybeJson(`${REGISTRY}/designs/${name}.json`)) ??
      (await maybeJson(`${API}/designs/${name}`)) ??
      (await maybeJson(`${API}/shares/${name}`)))
    : null;
  if (found?.preset) return { label: found.component ? `${found.name} ${found.component}` : (found.name ?? name), preset: found.preset };
  fail(`there is no design called "${name}"`, "Pick one at https://cosmic-ui.com and copy its prompt again.");
}

/** The designs this project has, kept next to what is generated from them. */
const DESIGNS_FILE = "ui/designs.json";

/**
 * What a project ends up with after adding a design: a component in the new one
 * takes all of its look from there, every other one keeps what it had.
 */
function mergeDesigns(had, added, schema) {
  if (!had) return added;
  const owner = Object.fromEntries(
    Object.entries(schema.components).flatMap(([component, { parts }]) => Object.keys(parts).map((slot) => [slot, component])),
  );
  const replaced = new Set(Object.keys(added.parts).map((slot) => owner[slot]));
  const parts = Object.fromEntries(Object.entries(had.parts ?? {}).filter(([slot]) => !replaced.has(owner[slot])));
  const theme = { ...had.theme, ...added.theme };
  return {
    version: added.version,
    name: added.parts && Object.keys(added.parts).length ? added.name : had.name,
    ...(Object.keys(theme).length ? { theme } : {}),
    ...(added.font ?? had.font ? { font: added.font ?? had.font } : {}),
    parts: { ...parts, ...added.parts },
  };
}

/**
 * Connect cosmic-ui.css to the stylesheet Tailwind is imported in. At the very
 * end, which Tailwind is fine with: new Next.js projects and everything built on
 * shadcn/ui define colors by the same names, and whichever comes last counts.
 */
async function linkTheme(mainCss, themePath) {
  const css = await readFile(mainCss, "utf8");
  if (css.includes(THEME_CSS)) return;
  const line = `/* Cosmic UI. Keep this last, so its colors win from others by the same name. */
@import "${importPath(dirname(mainCss), themePath)}";`;
  await writeFile(mainCss, `${css.trimEnd()}\n\n${line}\n`);
}

/**
 * Everything at once: set the project up, install the components, give them a
 * design. Doesn't ask, so it works the same typed by a person or run by an AI,
 * and can be run again to add designs. Checks first and writes after.
 */
async function cmdUse(cwd, names, flags) {
  const deps = await readDependencies(cwd);
  if (!deps) {
    fail(
      `no package.json in ${cwd}`,
      "Run this in your project's folder. Starting from nothing? Create one first: npm create vite@latest",
    );
  }
  const found = await inspectProject(cwd, deps);
  const framework = flags.framework ?? found.framework;
  if (!framework) fail("this is not a React or Vue project", "Cosmic UI works with React (Vite, Next.js) and Vue.");

  const tailwind = await findTailwind(cwd);
  const setup = tailwind.css || tailwind.outdated ? null : await planTailwind(cwd, deps);
  if (setup) tailwind.css = setup.css;
  if (!tailwind.css) {
    fail(
      tailwind.outdated ? "this project uses Tailwind CSS 3, and version 4 is needed" : "Tailwind CSS 4 is not set up in this project",
      tailwind.outdated
        ? "Upgrade it with: npx @tailwindcss/upgrade  Then run this again."
        : 'Set it up first: https://tailwindcss.com/docs/installation\nOne of your CSS files has to contain: @import "tailwindcss";  Then run this again.',
    );
  }

  // Several at once come together as one, the later ones winning.
  const schema = await getJson(`${REGISTRY}/presets.json`);
  const picked = names.length ? names : ["default"];
  const loaded = [];
  for (const name of picked) loaded.push(await loadDesign(cwd, name));
  const design = {
    label: loaded.map((d) => d.label).filter(Boolean).join(", ") || null,
    preset: loaded.reduce((had, d) => mergeDesigns(had, d.preset, schema), null),
  };
  const added = await loadPreset(design.preset);
  // A design is for some components. Without one, it is all of them, plain.
  const wanted = flags.only
    ? flags.only.split(",").map((n) => n.trim()).filter(Boolean)
    : added.components.length
      ? added.components
      : Object.keys(schema.components);
  const items = await resolve_(framework, wanted);
  const themeCss = await getText("theme.css");
  const baseCss = flags.noPage ? null : await getText("base.css");

  // Someone who set this up before has their reasons for where things are.
  const existing = await readConfig(cwd);
  const config = {
    framework,
    componentsDir: flags.dir ?? existing?.componentsDir ?? found.componentsDir,
    alias: flags.alias ?? (existing ? existing.alias : found.alias),
    ...(found.client ? { client: true } : {}),
    css: relative(cwd, tailwind.css),
  };
  const designsPath = join(resolve(cwd, config.componentsDir), DESIGNS_FILE);
  // "default" is no design at all, so it takes off what there was.
  const had = picked[0] !== "default" && existsSync(designsPath) ? JSON.parse(await readFile(designsPath, "utf8")) : null;
  const designs = mergeDesigns(had, design.preset, schema);
  const preset = await loadPreset(designs);
  if (setup) {
    await writeFile(setup.config, setup.configText);
    await writeFile(setup.css, setup.cssText);
    console.log(`${c.green("ok")} Tailwind CSS added to ${relative(cwd, setup.config)}`);
  }
  await writeFile(join(cwd, CONFIG_FILE), JSON.stringify(config, null, 2) + "\n");

  const { packages, written } = await writeItems(cwd, config, items, new Set(wanted), {
    overwrite: flags.overwrite,
    quiet: true,
  });

  const cssDir = join(resolve(cwd, config.componentsDir), "..");
  const themePath = join(cssDir, THEME_CSS);
  // Its colors are the project's to change, so it is only ever written once.
  if (!existsSync(themePath)) await writeFile(themePath, themeCss);
  if (baseCss) {
    await writeFile(join(cssDir, BASE_CSS), baseCss);
    await linkCss(themePath, BASE_CSS);
    PAGE_PACKAGES.forEach((p) => packages.add(p));
    if (preset.font) packages.add(preset.font.package);
  }
  await linkTheme(tailwind.css, themePath);

  console.log(`${c.green("ok")} ${wanted.length} components in ${config.componentsDir}/ui ${c.dim(`(${written} files written)`)}`);
  console.log(`${c.green("ok")} styles connected to ${config.css}`);
  await applyPreset(cwd, config, framework, preset, true);
  await mkdir(dirname(designsPath), { recursive: true });
  await writeFile(designsPath, JSON.stringify(designs, null, 2) + "\n");
  console.log(`${c.green("ok")} look: ${design.label ?? "plain, until you add a design"}`);

  if (setup) ["tailwindcss", "@tailwindcss/vite"].forEach((p) => packages.add(p));
  // The examples in the guide use icons, whether or not a component does.
  packages.add(framework === "vue" ? "@lucide/vue" : "lucide-react");
  const missing = [...packages].filter((p) => !deps[p]);
  await installPackages(cwd, missing, { ...flags, yes: true });

  await writeGuide(cwd, config);
  if (setup) {
    console.log(
      `${c.bold("to do")} ${config.css} still has the styles of the demo page this project came with. They center text and limit the width, so delete them along with that page.`,
    );
  }
  console.log(`${c.green("ok")} ${GUIDE_FILE} ${c.dim("(how to use all of it)")}`);
  console.log(`\n${c.bold("Cosmic UI is ready.")} Read ${GUIDE_FILE} before building any interface.`);
  console.log(c.dim("Whole apps built with these components: https://cosmic-ui.com/templates/"));
}

/** COSMIC.md, for the components that are in the project right now. */
async function writeGuide(cwd, config) {
  const framework = config.framework ?? "react";
  const componentsDir = resolve(cwd, config.componentsDir);
  const index = (await getJson(`${REGISTRY}/index.json`)).items.filter(
    (i) => i.framework === framework && !HELPERS.includes(i.name),
  );
  const here = [];
  const others = [];
  for (const item of index) {
    ((await installedSource(componentsDir, framework, item.name)) === null ? others : here).push(item);
  }
  const items = await Promise.all(here.map((i) => getJson(`${REGISTRY}/${framework}/${i.name}.json`)));

  const uiDir = join(config.componentsDir, "ui").split("\\").join("/");
  const alias = config.alias === undefined ? "@/components" : config.alias;
  // Without an alias there is no path that is right for every file.
  const from = alias === null ? config.componentsDir.split("\\").join("/") : alias;
  const example = (text) => text?.replaceAll("@/components/", `${from}/`);
  await writeFile(
    join(cwd, GUIDE_FILE),
    renderGuide({
      framework,
      uiDir,
      importFrom: `${from}/ui`,
      relativeImports: alias === null,
      cssFile: config.css ?? "the stylesheet that imports Tailwind",
      items: items.map((i) => ({ ...i, example: example(i.example) })),
      others,
    }),
  );
}

async function cmdGuide(cwd) {
  await writeGuide(cwd, await requireConfig(cwd));
  console.log(`${c.green("write  ")} ${GUIDE_FILE}`);
}

async function confirm(question) {
  // Non-interactive callers (CI, an agent) get the safe answer rather than a
  // process that hangs forever waiting on stdin.
  if (!process.stdin.isTTY) return false;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(`${question} ${c.dim("[Y/n]")} `);
  rl.close();
  return answer.trim() === "" || /^y(es)?$/i.test(answer.trim());
}

async function cmdList(cwd, flags) {
  const config = await readConfig(cwd);
  const index = await getJson(`${REGISTRY}/index.json`);
  const framework =
    flags.framework ?? config?.framework ?? (await detectFramework(cwd)) ?? "react";

  const items = index.items.filter((i) => i.framework === framework);

  if (flags.json) {
    console.log(JSON.stringify(items, null, 2));
    return;
  }

  console.log(c.bold(`\nCosmic UI components (${framework})\n`));
  const width = Math.max(...items.map((i) => i.name.length));
  for (const item of items) {
    console.log(`  ${item.name.padEnd(width)}  ${c.dim(item.description)}`);
  }
  console.log(c.dim(`\n${items.length} components. Add one: cosmic-ui add <name>`));
}

// ---------------------------------------------------------------- entry

function parseArgs(argv) {
  const flags = {};
  const positional = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("-")) {
      positional.push(arg);
      continue;
    }
    switch (arg) {
      case "-y":
      case "--yes":
        flags.yes = true;
        break;
      case "--all":
        flags.all = true;
        break;
      case "--overwrite":
        flags.overwrite = true;
        break;
      case "--force":
        flags.force = true;
        break;
      case "--no-install":
        flags.noInstall = true;
        break;
      case "--json":
        flags.json = true;
        break;
      case "--framework":
        flags.framework = argv[++i];
        break;
      case "--dir":
        flags.dir = argv[++i];
        break;
      case "--only":
        flags.only = argv[++i];
        break;
      case "--no-page":
        flags.noPage = true;
        break;
      case "--preset":
        flags.preset = argv[++i];
        if (!flags.preset) fail("--preset needs a file", "Usage: cosmic-ui add --preset <preset.json>");
        break;
      case "--alias":
        flags.alias = argv[++i];
        break;
      case "-h":
      case "--help":
        flags.help = true;
        break;
      case "-v":
      case "--version":
        flags.version = true;
        break;
      default:
        fail(`unknown option ${arg}`, "Run `cosmic-ui --help`.");
    }
  }

  return { command: positional[0], names: positional.slice(1), flags };
}

const HELP = `
${c.bold("cosmic-ui")} - sci-fi components for React and Vue

  ${c.bold("use")} <design...>      Set up components in designs, or add some. Never asks anything
  ${c.bold("guide")}                Write COSMIC.md again, which tells an AI how to use the components
  ${c.bold("init")}                 Create cosmic.json and write the design tokens
  ${c.bold("add")} <component...>   Add components, with their dependencies
  ${c.bold("apply")} <preset.json>  Restyle installed components from an exported preset
  ${c.bold("list")}                 Show every available component

Options
  --framework <react|vue>   Override the framework
  --dir <path>              Components directory      (default src/components)
  --alias <path>            Import alias              (default @/components)
  --only <a,b,c>            With use: only these components
  --no-page                 With use: leave the page's background and font alone
  --preset <file>           With add: apply a preset too (adds its components if none are named)
  --all                     With add: every component
  --overwrite               Replace files that exist
  --no-install              Print the install command instead of running it
  -y, --yes                 Assume yes, never prompt
  --json                    With list: machine-readable output
  --force                   With init: overwrite cosmic.json

Examples
  npx @left4code/cosmic-ui-cli use default
  npx @left4code/cosmic-ui-cli init
  npx @left4code/cosmic-ui-cli add button dialog
  npx @left4code/cosmic-ui-cli add --all --yes
  npx @left4code/cosmic-ui-cli add --preset cosmic-preset.json
  npx @left4code/cosmic-ui-cli apply cosmic-preset.json
  npx @left4code/cosmic-ui-cli list --json
`;

async function main() {
  const { command, names, flags } = parseArgs(process.argv.slice(2));
  const cwd = process.cwd();

  if (flags.version) {
    const pkg = JSON.parse(
      await readFile(new URL("../package.json", import.meta.url), "utf8"),
    );
    console.log(pkg.version);
    return;
  }

  if (flags.help || !command) {
    console.log(HELP);
    return;
  }

  switch (command) {
    case "use":
      return cmdUse(cwd, names, flags);
    case "guide":
      return cmdGuide(cwd);
    case "init":
      return cmdInit(cwd, flags);
    case "add":
      return cmdAdd(cwd, names, flags);
    case "apply":
      return cmdApply(cwd, names, flags);
    case "list":
      return cmdList(cwd, flags);
    default:
      fail(`unknown command "${command}"`, "Run `cosmic-ui --help`.");
  }
}

main().catch((error) => {
  fail(error?.message ?? String(error));
});
