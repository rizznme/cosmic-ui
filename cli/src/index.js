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
import { compilePreset } from "./preset.js";

const REGISTRY = process.env.COSMIC_UI_REGISTRY ?? "https://cosmic-ui.com/r";
const CONFIG_FILE = "cosmic.json";
const THEME_CSS = "cosmic-ui.css";
const PRESET_CSS = "cosmic-preset.css";
const PRESET_MODULE = "ui/preset.ts";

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

async function getJson(url) {
  let res;
  try {
    res = await fetch(url);
  } catch (cause) {
    fail(`could not reach ${url}`, cause?.message);
  }
  if (res.status === 404) return null;
  if (!res.ok) fail(`${url} responded ${res.status}`);
  return res.json();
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

/** Make cosmic-ui.css pull in the preset. @import only counts at the very top. */
async function linkPresetCss(themePath) {
  if (!existsSync(themePath)) return false;
  const css = await readFile(themePath, "utf8");
  if (!css.includes(PRESET_CSS)) {
    await writeFile(themePath, `@import "./${PRESET_CSS}";\n${css}`);
  }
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
async function applyPreset(cwd, config, framework, { frames, css, components, unknown }) {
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
  console.log(`${c.green("write  ")} ${relative(cwd, modulePath)} ${c.dim("(frames)")}`);

  const cssPath = join(cssDir, PRESET_CSS);
  await writeFile(
    cssPath,
    `/* Generated by \`cosmic-ui apply\`. Edit the preset and apply it again instead. */\n${css}\n`,
  );
  console.log(`${c.green("write  ")} ${relative(cwd, cssPath)} ${c.dim("(sizes and colors)")}`);

  if (!(await linkPresetCss(join(cssDir, THEME_CSS)))) {
    console.log(
      `\nImport it from the CSS file that has @import "tailwindcss":\n  @import "./${PRESET_CSS}";`,
    );
  }
  if (unknown.length) {
    console.log(`\nNot covered by this version, left out: ${unknown.join(", ")}`);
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
    else if (!source.includes("/ui/preset")) outdated.push(name);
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
  const themeRes = await fetch(`${REGISTRY}/theme.css`);
  if (themeRes.ok) {
    const themePath = join(cwd, config.componentsDir, "..", THEME_CSS);
    await mkdir(dirname(themePath), { recursive: true });
    await writeFile(themePath, await themeRes.text());
    // Re-running init on a project with a preset must not unhook it.
    if (existsSync(join(dirname(themePath), PRESET_CSS))) await linkPresetCss(themePath);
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
  const requested = new Set(names);
  const componentsDir = resolve(cwd, config.componentsDir);
  const alias = config.alias ?? "@/components";

  const npmDeps = new Set();
  let written = 0;
  let skipped = 0;

  for (const item of items.values()) {
    for (const file of item.files) {
      const target = join(componentsDir, file.path);

      // The preset module belongs to `apply`. Even --overwrite leaves it alone,
      // or refreshing one component would wipe the project's frames.
      const keep = file.path === PRESET_MODULE || !flags.overwrite;
      if (existsSync(target) && keep) {
        console.log(`${c.dim("skip   ")} ${relative(cwd, target)} ${c.dim("(exists)")}`);
        skipped++;
        continue;
      }

      // The registry serves the default alias; rewrite if this project uses
      // another one.
      const content =
        alias === "@/components"
          ? file.content
          : file.content.replaceAll("@/components/", `${alias}/`);

      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, content);
      console.log(
        `${c.green("write  ")} ${relative(cwd, target)}` +
          (requested.has(item.name) ? "" : c.dim(`  (needed by another component)`)),
      );
      written++;
    }
    for (const dep of item.dependencies ?? []) npmDeps.add(dep);
  }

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

  if (npmDeps.size === 0) return;

  const packages = [...npmDeps].sort();
  const pm = detectPackageManager(cwd);

  if (flags.noInstall) {
    console.log(`\nInstall these yourself:\n  ${pm} ${installArgs(pm, packages).join(" ")}`);
    return;
  }

  const proceed =
    flags.yes || (await confirm(`\nInstall ${packages.length} package(s) with ${pm}?`));

  if (!proceed) {
    console.log(`\nSkipped. Run it later:\n  ${pm} ${installArgs(pm, packages).join(" ")}`);
    return;
  }

  console.log(c.dim(`\n${pm} ${installArgs(pm, packages).join(" ")}\n`));
  const ok = await run(pm, installArgs(pm, packages), cwd);
  if (!ok) {
    fail(
      "dependency install failed",
      `Run it yourself: ${pm} ${installArgs(pm, packages).join(" ")}`,
    );
  }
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

  ${c.bold("init")}                 Create cosmic.json and write the design tokens
  ${c.bold("add")} <component...>   Add components, with their dependencies
  ${c.bold("apply")} <preset.json>  Restyle installed components from an exported preset
  ${c.bold("list")}                 Show every available component

Options
  --framework <react|vue>   Override the framework
  --dir <path>              Components directory      (default src/components)
  --alias <path>            Import alias              (default @/components)
  --preset <file>           With add: apply a preset too (adds its components if none are named)
  --all                     With add: every component
  --overwrite               Replace files that exist
  --no-install              Print the install command instead of running it
  -y, --yes                 Assume yes, never prompt
  --json                    With list: machine-readable output
  --force                   With init: overwrite cosmic.json

Examples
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
