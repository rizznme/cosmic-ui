/**
 * Finds out what kind of project this is, so that `use` can fit in instead of
 * asking. Everything here only reads.
 */
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

const SKIP = new Set(["node_modules", "dist", "build", "out", "coverage", "public", "vendor"]);

/** @returns {Promise<Record<string, string> | null>} All dependencies, or null without a package.json. */
export async function readDependencies(cwd) {
  const path = join(cwd, "package.json");
  if (!existsSync(path)) return null;
  try {
    const pkg = JSON.parse(await readFile(path, "utf8"));
    return { ...pkg.dependencies, ...pkg.devDependencies };
  } catch {
    return {};
  }
}

/** tsconfig files are JSON with comments and trailing commas. */
function parseLoose(text) {
  const clean = text
    .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, string) => string ?? "")
    .replace(/,(\s*[}\]])/g, "$1");
  return JSON.parse(clean);
}

async function readText(path) {
  return existsSync(path) ? readFile(path, "utf8") : "";
}

/**
 * Where "@/" points, as a directory relative to the project, or null if it isn't
 * set up everywhere it has to be. Vite doesn't read tsconfig, so an alias only
 * there type-checks and then fails to build.
 */
async function findAlias(cwd, deps) {
  if (deps.nuxt) return existsSync(join(cwd, "app")) ? "app" : "";
  for (const name of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"]) {
    let paths;
    try {
      paths = parseLoose(await readText(join(cwd, name))).compilerOptions?.paths;
    } catch {
      continue;
    }
    const target = paths?.["@/*"]?.[0];
    if (!target) continue;
    if (!deps.next) {
      const configs = (await readdir(cwd)).filter((f) => /^(vite|astro)\.config\./.test(f));
      const text = (await Promise.all(configs.map((f) => readText(join(cwd, f))))).join("\n");
      const bundled = /tsconfigPaths|tsconfig-paths/.test(text) || /["']@\/?["']/.test(text) || deps.astro;
      if (configs.length && !bundled) return null;
    }
    return target.replace(/^\.\//, "").replace(/\/?\*$/, "");
  }
  return null;
}

/** Every stylesheet, nearest first, so the app's own comes before a nested package's. */
async function stylesheets(cwd) {
  const found = [];
  const walk = async (dir, depth) => {
    if (depth > 6) return;
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || SKIP.has(entry.name)) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await walk(path, depth + 1);
      // Not the ones we wrote ourselves.
      else if (/^(?!cosmic-).*\.css$/.test(entry.name)) found.push({ path, depth });
    }
  };
  await walk(cwd, 0);
  return found.sort((a, b) => a.depth - b.depth).map((f) => f.path);
}

/**
 * The stylesheet Tailwind is imported in.
 * @returns {Promise<{ css: string | null, outdated: boolean }>} `outdated` when it is set up the way version 3 was.
 */
export async function findTailwind(cwd) {
  let outdated = false;
  for (const path of await stylesheets(cwd)) {
    const text = (await readFile(path, "utf8")).replace(/\/\*[\s\S]*?\*\//g, "");
    if (/@import\s+(url\()?["']tailwindcss["']/.test(text)) return { css: path, outdated: false };
    if (/@tailwind\s+(base|utilities)/.test(text)) outdated = true;
  }
  return { css: null, outdated };
}

/**
 * What it takes to set Tailwind up in a plain Vite project, or null when this
 * isn't one, or not one that looks the way Vite makes them. Changing a config
 * file by guesswork is worse than saying what has to be done.
 * @returns {Promise<{ config: string, configText: string, css: string, cssText: string } | null>}
 */
export async function planTailwind(cwd, deps) {
  if (!deps.vite || deps.tailwindcss || deps.next || deps.nuxt || deps.astro) return null;
  const config = (await readdir(cwd)).find((f) => /^vite\.config\.(ts|js|mts|mjs)$/.test(f));
  const entry = ["main.tsx", "main.ts", "main.jsx", "main.js"].map((f) => join(cwd, "src", f)).find(existsSync);
  if (!config || !entry) return null;

  const before = await readText(join(cwd, config));
  const plugins = before.match(/plugins:\s*\[/g);
  const lastImport = [...before.matchAll(/^import .*$/gm)].pop();
  const style = (await readText(entry)).match(/import\s+["'](\.[^"']+\.css)["']/);
  if (plugins?.length !== 1 || !lastImport || !style) return null;

  const css = join(dirname(entry), style[1]);
  const end = lastImport.index + lastImport[0].length;
  return {
    config: join(cwd, config),
    configText: `${before.slice(0, end)}\nimport tailwindcss from '@tailwindcss/vite'${lastImport[0].endsWith(";") ? ";" : ""}${before.slice(end)}`.replace(
      /plugins:\s*\[/,
      (found) => `${found}tailwindcss(), `,
    ),
    css,
    cssText: `@import "tailwindcss";\n\n${await readText(css)}`,
  };
}

export async function inspectProject(cwd, deps) {
  const root = await findAlias(cwd, deps);
  // Without an alias: next to the rest of the source, wherever that is.
  const source = root ?? (existsSync(join(cwd, "src")) ? "src" : existsSync(join(cwd, "app")) && deps.nuxt ? "app" : "");
  return {
    framework: deps.vue || deps.nuxt ? "vue" : deps.react ? "react" : null,
    /** Server components can't use hooks, so there every file has to say it runs in the browser. */
    client: Boolean(deps.next),
    componentsDir: join(source, "components"),
    /** null: files import each other by relative path. */
    alias: root === null ? null : "@/components",
  };
}

/** How one file imports another, as "./x" or "../y/x". */
export function importPath(fromDir, to) {
  const path = relative(fromDir, to).split("\\").join("/");
  return path.startsWith(".") ? path : `./${path}`;
}
