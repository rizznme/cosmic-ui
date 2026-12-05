// Runs `use` in small stand-ins for real projects. It needs a registry to talk to:
// npm run dev, then npm run test:cli
import assert from "node:assert/strict";
import { execFile, execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createServer } from "node:http";
import { test } from "node:test";

const CLI = new URL("../src/index.js", import.meta.url).pathname;
const env = { ...process.env, COSMIC_UI_REGISTRY: process.env.COSMIC_UI_REGISTRY ?? "http://localhost:4321/r" };

function project(files) {
  const dir = mkdtempSync(join(tmpdir(), "cosmic-"));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof content === "string" ? content : JSON.stringify(content, null, 2));
  }
  return {
    dir,
    read: (path) => readFileSync(join(dir, path), "utf8"),
    has: (path) => existsSync(join(dir, path)),
    write: (path, content) => writeFileSync(join(dir, path), content),
    use: (...args) => {
      const extra = typeof args[0] === "object" ? args.shift() : {};
      const r = spawnSync("node", [CLI, "use", ...args, "--no-install"], { cwd: dir, env: { ...env, ...extra }, encoding: "utf8" });
      return { ok: r.status === 0, out: r.stdout + r.stderr };
    },
  };
}
const deps = (...names) => ({ dependencies: Object.fromEntries(names.map((n) => [n, "*"])) });
const VITE = `import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({\n  plugins: [react()],\n})\n`;
const ALIASED = VITE.replace("plugins:", `resolve: { alias: { "@": "/src" } },\n  plugins:`);
const PATHS = `{\n  // comments are allowed here\n  "compilerOptions": { "paths": { "@/*": ["./src/*"], } },\n}`;

test("a new Vite project gets Tailwind, the components and the guide", () => {
  const p = project({
    "package.json": deps("react", "vite"),
    "vite.config.ts": VITE,
    "src/main.tsx": `import './index.css'\n`,
    "src/index.css": ":root { --text: red }\n",
  });
  const r = p.use();
  assert.ok(r.ok, r.out);
  assert.match(p.read("vite.config.ts"), /import tailwindcss from '@tailwindcss\/vite'/);
  assert.match(p.read("vite.config.ts"), /plugins: \[tailwindcss\(\), react\(\)\]/);
  const css = p.read("src/index.css");
  assert.ok(css.startsWith('@import "tailwindcss";') && css.includes("--text: red"));
  assert.ok(css.trimEnd().endsWith('@import "./cosmic-ui.css";'));
  assert.match(p.read("src/components/ui/button.tsx"), /from "\.\/frame"/);
  assert.match(r.out, /tailwindcss/);
  assert.match(p.read("COSMIC.md"), /### button/);
});

test("running it again changes nothing", () => {
  const p = project({
    "package.json": deps("react", "vite"),
    "vite.config.ts": VITE,
    "src/main.tsx": `import './index.css'\n`,
    "src/index.css": "",
  });
  const files = ["vite.config.ts", "src/index.css", "src/cosmic-ui.css", "src/cosmic-base.css", "cosmic.json", "COSMIC.md"];
  p.use();
  const before = files.map(p.read);
  p.write("src/components/ui/button.tsx", "// mine, with presetFrames\n");
  assert.ok(p.use().ok);
  assert.deepEqual(files.map(p.read), before);
  assert.equal(p.read("src/components/ui/button.tsx"), "// mine, with presetFrames\n");
});

test("an alias is used when it works everywhere, and only then", () => {
  const files = { "package.json": deps("react", "vite", "tailwindcss"), "tsconfig.json": PATHS, "src/app.css": '@import "tailwindcss";' };
  const both = project({ ...files, "vite.config.ts": ALIASED });
  assert.ok(both.use().ok);
  assert.match(both.read("src/components/ui/button.tsx"), /from "@\/components\/ui\/frame"/);
  const half = project({ ...files, "vite.config.ts": VITE });
  assert.ok(half.use().ok);
  assert.match(half.read("src/components/ui/button.tsx"), /from "\.\/frame"/);
});

test("Next.js files say they run in the browser", () => {
  const p = project({
    "package.json": deps("react", "next", "tailwindcss"),
    "tsconfig.json": PATHS.replace("./src/*", "./*"),
    "app/globals.css": '@import "tailwindcss";\n@theme inline { --color-background: var(--background); }\n',
  });
  assert.ok(p.use().ok);
  assert.ok(p.read("components/ui/select.tsx").startsWith('"use client";'));
  // Last, or the project's own --color-background would win.
  assert.ok(p.read("app/globals.css").trimEnd().endsWith('@import "../cosmic-ui.css";'));
});

test("Vue components import each other from their own folders", () => {
  const p = project({ "package.json": deps("vue", "vite", "tailwindcss"), "vite.config.ts": VITE, "src/style.css": '@import "tailwindcss";' });
  assert.ok(p.use().ok);
  assert.match(p.read("src/components/ui/select/SelectTrigger.vue"), /from "\.\.\/button\.vue"/);
});

test("only some components, and no page design", () => {
  const p = project({ "package.json": deps("react", "tailwindcss"), "src/app.css": '@import "tailwindcss";' });
  assert.ok(p.use("default", "--only", "button,input", "--no-page").ok);
  assert.ok(p.has("src/components/ui/input.tsx") && !p.has("src/components/ui/dialog.tsx"));
  assert.ok(!p.has("src/cosmic-base.css") && !p.read("src/cosmic-ui.css").includes("cosmic-base"));
});

test("a preset file sets the look, and default takes it off again", () => {
  const p = project({
    "package.json": deps("react", "tailwindcss"),
    "src/app.css": '@import "tailwindcss";',
    "mine.json": { version: 1, name: "Mine", theme: { primary: "#ff0000" }, parts: { "select-item": { paddingX: 32 } } },
  });
  assert.ok(p.use("mine.json").ok);
  assert.match(p.read("src/cosmic-preset.css"), /--color-primary: #ff0000;[\s\S]*--select-item-padding-x: 2rem;/);
  assert.ok(p.use("default").ok);
  assert.doesNotMatch(p.read("src/cosmic-preset.css"), /--/);
});

test("a preset's own colors follow the token, and its font comes along", () => {
  const p = project({
    "package.json": deps("react", "tailwindcss"),
    "src/app.css": '@import "tailwindcss";',
    "mine.json": {
      version: 1,
      name: "Mine",
      font: "rajdhani",
      theme: { primary: "#FF0000" },
      parts: { "select-item": { colors: { default: { text: "#ff0000", fill: "#ff000066", line: "#00ff00" } } } },
    },
  });
  const r = p.use("mine.json");
  assert.ok(r.ok, r.out);
  const css = p.read("src/cosmic-preset.css");
  assert.match(css, /@import "@fontsource\/rajdhani\/500\.css";[\s\S]*--font-cosmic: "Rajdhani"/);
  assert.match(css, /--select-item-text-color: var\(--color-primary\);/);
  assert.match(css, /--select-item-fill-color: color-mix\(in srgb, var\(--color-primary\) 40%, transparent\);/);
  assert.match(css, /--select-item-line-color: #00ff00;/);
  assert.match(r.out, /@fontsource\/rajdhani/);
  // With a page design of its own, the font isn't ours to choose.
  const own = project({ "package.json": deps("react", "tailwindcss"), "src/app.css": '@import "tailwindcss";', "mine.json": p.read("mine.json") });
  assert.ok(own.use("mine.json", "--no-page").ok);
  assert.doesNotMatch(own.read("src/cosmic-preset.css"), /@import/);
});

test("a design brings only its components, and adding one keeps the others", () => {
  const frame = (x) => [{ id: 1, path: [["M", `${x}`, "0"], ["L", "100%", "0"], ["L", "100%", "100%"], ["L", "0", "100%"], ["M", `${x}`, "0"]] }];
  const p = project({
    "package.json": deps("react", "tailwindcss"),
    "src/app.css": '@import "tailwindcss";',
    "a.json": { version: 1, name: "A", parts: { button: { frames: frame(7) }, input: { frames: frame(8) } } },
    "b.json": { version: 1, name: "B", font: "rajdhani", parts: { input: { frames: frame(9) }, checkbox: { frames: frame(10) } } },
  });
  assert.ok(p.use("a.json").ok);
  assert.ok(p.has("src/components/ui/input.tsx") && !p.has("src/components/ui/dialog.tsx"));
  const b = p.use("b.json");
  assert.ok(b.ok, b.out);
  assert.ok(p.has("src/components/ui/checkbox.tsx") && !p.has("src/components/ui/dialog.tsx"));
  const frames = p.read("src/components/ui/preset.ts");
  // Button kept A's, Input took B's.
  assert.match(frames, /"button": \[[\s\S]*?"7"/);
  assert.match(frames, /"input": \[[\s\S]*?"9"/);
  assert.match(frames, /"checkbox": \[[\s\S]*?"10"/);
  assert.deepEqual(Object.keys(JSON.parse(p.read("src/components/ui/designs.json")).parts).sort(), ["button", "checkbox", "input"]);
  assert.match(p.read("src/cosmic-preset.css"), /Rajdhani/);
  // Both in one go come out the same.
  const q = project({ "package.json": deps("react", "tailwindcss"), "src/app.css": '@import "tailwindcss";', "a.json": p.read("a.json"), "b.json": p.read("b.json") });
  assert.ok(q.use("a.json", "b.json").ok);
  assert.equal(q.read("src/components/ui/preset.ts"), frames);
});

test("a code from the site", async () => {
  const shared = { code: "k3x9pq", name: "Mine", preset: { version: 1, name: "Mine", theme: { primary: "#00ff00" }, parts: {} } };
  const server = createServer((req, res) => {
    const found = req.url === "/api/shares/k3x9pq" ? shared : null;
    res.writeHead(found ? 200 : 404, { "Content-Type": "application/json" }).end(JSON.stringify(found ?? {}));
  });
  await new Promise((done) => server.listen(0, done));
  const api = { COSMIC_UI_API: `http://localhost:${server.address().port}/api` };
  const p = project({ "package.json": deps("react", "tailwindcss"), "src/app.css": '@import "tailwindcss";' });
  // spawnSync would hold up this process, and the server with it.
  const run = (...args) =>
    new Promise((done) => {
      const child = execFile("node", [CLI, "use", ...args, "--no-install"], { cwd: p.dir, env: { ...env, ...api } }, (error, stdout, stderr) =>
        done({ ok: !error, out: stdout + stderr }),
      );
      return child;
    });
  const r = await run("k3x9pq");
  assert.ok(r.ok, r.out);
  assert.match(p.read("src/cosmic-preset.css"), /--color-primary: #00ff00;/);
  assert.match(r.out, /look: Mine/);
  assert.match((await run("nothing")).out, /no design called "nothing"/);
  server.close();
});

test("when it can't go on, it says why and has written nothing", () => {
  const cases = [
    [{}, /no package\.json/],
    [{ "package.json": deps("svelte") }, /not a React or Vue project/],
    [{ "package.json": deps("react", "tailwindcss"), "src/a.css": "@tailwind base;" }, /Tailwind CSS 3[\s\S]*npx @tailwindcss\/upgrade/],
    [{ "package.json": deps("react"), "src/a.css": "/* @import 'tailwindcss' */" }, /Tailwind CSS 4 is not set up/],
    [{ "package.json": deps("react", "vite"), "vite.config.ts": "export default makeConfig()", "src/main.tsx": "import './a.css'", "src/a.css": "" }, /Tailwind CSS 4 is not set up/],
  ];
  for (const [files, message] of cases) {
    const p = project(files);
    const r = p.use();
    assert.ok(!r.ok);
    assert.match(r.out, message);
    assert.ok(!p.has("cosmic.json") && !p.has("COSMIC.md") && !p.has("src/components"));
  }
  const p = project({ "package.json": deps("react", "tailwindcss"), "src/a.css": '@import "tailwindcss";' });
  assert.match(p.use("no-such-design").out, /no design called "no-such-design"/);
  assert.ok(!p.has("cosmic.json"));
});

test("the CLI ships what it imports", () => {
  const files = execFileSync("npm", ["pack", "--dry-run", "--json"], { cwd: new URL("..", import.meta.url), encoding: "utf8" });
  const packed = JSON.parse(files)[0].files.map((f) => f.path);
  for (const name of ["index", "preset", "project", "guide"]) assert.ok(packed.includes(`src/${name}.js`), name);
  assert.ok(packed.includes("LICENSE"));
});
