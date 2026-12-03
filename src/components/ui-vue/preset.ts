import type { Paths } from "@left4code/svg-renderer";

/**
 * Frame outlines that replace the ones built into the components, keyed by the
 * part they belong to (e.g. "button", "select-content").
 *
 * Empty by default, so every component draws its own outline. The CLI rewrites
 * this whole file from an exported preset (`cosmic-ui apply my-ui.json`), which
 * is why it lives apart from the components: re-applying a preset never touches
 * a component you have edited.
 */
export const presetFrames: Record<string, Paths> = {};
