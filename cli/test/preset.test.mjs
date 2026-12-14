// The preset compiler on its own, with a small schema of its own: no registry needed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { compilePreset } from "../src/preset.js";

const part = (extra = {}) => ({
  prefix: "--menu-content",
  scope: ":root",
  stockFrames: 0,
  states: { default: { label: "Default", selector: '[data-slot="menu-content"]' } },
  slots: [],
  settings: [{ key: "gap", default: 4, min: 0, max: 64 }],
  vars: { "--menu-content-gap": ["gap"] },
  lineHeights: {},
  ...extra,
});
const schema = (extra) => ({
  version: 1,
  animations: ["blinky", "glitch"],
  components: { menu: { parts: { "menu-content": part(extra) } } },
});
const css = (source, extra = { animation: "--menu-content-animation" }) =>
  compilePreset({ version: 1, parts: { "menu-content": source } }, schema(extra)).css;

test("a part's animation becomes the variable its component reads", () => {
  assert.match(css({ gap: 8, animation: "glitch" }), /--menu-content-animation: glitch;/);
});

test("without one, or with one this version doesn't know, nothing is written", () => {
  for (const animation of [undefined, "melt", 3, "none"]) {
    assert.doesNotMatch(css({ gap: 8, animation }), /animation/);
  }
});

test("a part that doesn't appear and disappear takes none", () => {
  assert.doesNotMatch(css({ gap: 8, animation: "glitch" }, {}), /animation/);
});

test("the schema knows exactly the presets Animate has", async () => {
  const { animatePresets } = await import("../../src/components/ui/animate/core.ts");
  const { animations } = await import("../../src/lib/preset-schema.ts");
  assert.deepEqual([...animations], [...animatePresets]);
});

test("any other part enters with it: set on its own element, and not inherited", () => {
  const out = css({ gap: 8, animation: "glitch" }, { appear: true });
  assert.match(out, /@property --cosmic-appear \{\s*syntax: "\*";\s*inherits: false;\s*\}/);
  assert.match(out, /\[data-slot="menu-content"\] \{\s*--cosmic-appear: glitch;\s*\}/);
  assert.doesNotMatch(out, /--menu-content-animation/);
});

test("without an entrance, there is no @property either", () => {
  assert.doesNotMatch(css({ gap: 8 }, { appear: true }), /@property|cosmic-appear/);
});
