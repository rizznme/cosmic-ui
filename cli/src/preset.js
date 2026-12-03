/**
 * Turns an exported preset into what components read: frame outlines and CSS.
 *
 * Shared by the CLI and the editor on cosmic-ui.com, so the canvas shows exactly
 * what ends up in a project. Plain JavaScript with no imports, because the CLI
 * ships it as it is.
 *
 * Everything in a preset may have been edited by hand. Values are checked or
 * rebuilt on the way through, and nothing else from the file reaches the output.
 */

const HEX = /^#([0-9a-f]{6}|[0-9a-f]{8})$/i;
const COORD = /^[\d\s.%+-]+$/;

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/** @param {string} where @param {string} what @returns {never} */
function bad(where, what) {
  throw new Error(`${where} has ${what}`);
}

function color(value, where) {
  if (typeof value === "string" && HEX.test(value)) return value;
  bad(where, `a color that can't be read: ${value}`);
}

/**
 * Where a frame's color comes from. A stock frame reads the variable the
 * component already sets, so code that overrides it through className still
 * wins. The component knows nothing about added frames, so those read the
 * preset directly and fall back to the stock frame they are based on.
 */
export function frameStyle({ id, base, strokeWidth, closed }, { prefix, stockFrames }) {
  const from = (kind) =>
    id <= stockFrames
      ? `var(--color-frame-${id}-${kind})`
      : `var(${prefix}-frame-${id}-${kind},var(--color-frame-${base}-${kind}))`;
  // An open outline is a line. It has nothing to fill.
  return { strokeWidth: `${strokeWidth}`, stroke: from("stroke"), fill: closed ? from("fill") : "none" };
}

function compileFrames(frames, part, where, states) {
  if (!Array.isArray(frames) || frames.length === 0) bad(where, "no frames");
  return frames.map((frame) => {
    const { id, path } = frame ?? {};
    const strokeWidth = Number(frame?.strokeWidth ?? 1);
    if (!Array.isArray(path) || !Number.isInteger(id) || !Number.isFinite(strokeWidth)) {
      bad(where, "a frame that can't be read");
    }
    const steps = path.map((step) => {
      const ok = Array.isArray(step) && /^[ML]$/.test(step[0]) && COORD.test(`${step[1]}`) && COORD.test(`${step[2]}`);
      if (!ok) bad(where, "a frame that can't be read");
      return [step[0], `${step[1]}`, `${step[2]}`];
    });
    const [first, last] = [steps[0], steps[steps.length - 1]];
    const closed = steps.length > 3 && first[1] === last[1] && first[2] === last[2];

    for (const state of Object.keys(part.states)) {
      for (const kind of ["stroke", "fill"]) {
        const value = frame.colors?.[state]?.[kind];
        const name = `${part.prefix}-frame-${id}-${kind}`;
        if (value !== undefined) states[state].push(`${name}: ${color(value, where)};`);
        // A part that borrows another one's variables would otherwise pick up
        // the color of that one's frame with the same number.
        else if (part.inherits && id > part.stockFrames) states[state].push(`${name}: initial;`);
      }
    }
    const base = Number.isInteger(frame.base) ? frame.base : 1;
    return {
      style: frameStyle({ id, base, strokeWidth, closed }, part),
      path: steps,
      // Keeps fractions of a pixel, which short slanted sides need for their angle.
      ...(frame.precise === true ? { precise: true } : {}),
    };
  });
}

const rem = (px) => `${px / 16}rem`;

function compileSizes(part, source, where) {
  const read = (key) => {
    const value = source[key] ?? part.settings.find((s) => s.key === key)?.default;
    if (typeof value !== "number" || !Number.isFinite(value)) bad(where, `a size that isn't a number: ${key}`);
    return value;
  };
  return [
    ...Object.entries(part.vars).map(([name, keys]) => `${name}: ${keys.map((key) => rem(read(key))).join(" ")};`),
    // Set along with the text size: an inherited line height differs per project,
    // and the component's height with it. Whole pixels keep the canvas whole too.
    ...Object.entries(part.lineHeights).map(([name, [key, ratio]]) => `${name}: ${rem(Math.round(read(key) * ratio))};`),
  ];
}

/**
 * @param {any} preset An exported preset file.
 * @param {{ version: number, theme?: Record<string, string>, components: Record<string, { parts: Record<string, any> }> }} schema
 * @returns {{ frames: Record<string, any>, css: string, components: string[], unknown: string[] }}
 */
export function compilePreset(preset, schema) {
  if (!isObject(preset) || !isObject(preset.parts)) throw new Error("This is not a Cosmic UI preset");
  if (preset.version !== schema.version) {
    throw new Error(`This preset is version ${preset.version}, expected ${schema.version}`);
  }

  const frames = {};
  const rules = [];
  const components = [];
  const seen = new Set();
  const rule = (selector, lines) => {
    if (!lines.length) return;
    const same = rules.find((r) => r.selector === selector);
    if (same) same.lines.push(...lines);
    else rules.push({ selector, lines });
  };

  const theme = Object.entries(schema.theme ?? {}).flatMap(([key, name]) =>
    preset.theme?.[key] === undefined ? [] : [`${name}: ${color(preset.theme[key], "the theme of this preset")};`],
  );
  rule(":root", theme);

  // In the schema's order, not the file's: a part that borrows Button's
  // variables has to come after Button to override them.
  for (const [component, { parts }] of Object.entries(schema.components)) {
    for (const [slot, part] of Object.entries(parts)) {
      const source = preset.parts[slot];
      if (!isObject(source)) continue;
      seen.add(slot);
      if (!components.includes(component)) components.push(component);

      const where = `${slot} in this preset`;
      const states = Object.fromEntries(Object.keys(part.states).map((state) => [state, []]));
      for (const state of Object.keys(states)) {
        for (const { key, var: name } of part.slots) {
          const value = source.colors?.[state]?.[key];
          if (value !== undefined) states[state].push(`${name}: ${color(value, where)};`);
        }
      }
      if (part.stockFrames) frames[slot] = compileFrames(source.frames, part, where, states);
      rule(part.scope, compileSizes(part, source, where));
      for (const [state, lines] of Object.entries(states)) rule(part.states[state].selector, lines);
    }
  }

  return {
    frames,
    css: rules.map((r) => `${r.selector} {\n${r.lines.map((l) => `  ${l}`).join("\n")}\n}`).join("\n\n"),
    components,
    unknown: Object.keys(preset.parts).filter((slot) => !seen.has(slot)),
  };
}
