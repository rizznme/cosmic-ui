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

function hex(value, where) {
  if (typeof value === "string" && HEX.test(value)) return value.toLowerCase();
  bad(where, `a color that can't be read: ${value}`);
}

/**
 * A color that is the preset's own primary or accent, at any opacity, is written
 * as that token. Someone who changes the token in their project then changes
 * everything, the way they would expect.
 */
function colorReader(theme, schemaTheme) {
  const tokens = ["primary", "accent"].flatMap((key) =>
    theme[key] && schemaTheme[key] ? [[hex(theme[key], "the theme of this preset").slice(0, 7), schemaTheme[key]]] : [],
  );
  return (value, where) => {
    const read = hex(value, where);
    const token = tokens.find(([rgb]) => read.startsWith(rgb))?.[1];
    if (!token) return read;
    const opacity = read.length > 7 ? Math.round(parseInt(read.slice(7), 16) / 2.55) : 100;
    if (opacity === 100) return `var(${token})`;
    return opacity === 0 ? "transparent" : `color-mix(in srgb, var(${token}) ${opacity}%, transparent)`;
  };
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

function compileFrames(frames, part, where, states, color) {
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

/** Where a part's entrance is set: on its own element, and nowhere else. */
const APPEAR_VAR = "--cosmic-appear";
// Not inherited, or a Card's entrance would be every part's inside it too.
const APPEAR_PROPERTY = `@property ${APPEAR_VAR} {\n  syntax: "*";\n  inherits: false;\n}`;

/**
 * The Animate preset of a part, as the variable its component reads: for one
 * that opens and closes, what it does that with; for every other part, what it
 * enters with when it first comes into view. Only by name, like a font: one
 * this version doesn't know is left out, and the part keeps its own look.
 */
function animationOf(source, schema) {
  const name = source.animation;
  return typeof name === "string" && (schema.animations ?? []).includes(name) ? name : null;
}

/**
 * @param {any} preset An exported preset file.
 * @param {{ version: number, theme?: Record<string, string>, fonts?: Record<string, any>, animations?: readonly string[], components: Record<string, { parts: Record<string, any> }> }} schema
 * @returns {{ frames: Record<string, any>, css: string, font: { name: string, package: string, imports: string[] } | null, components: string[], unknown: string[] }}
 */
export function compilePreset(preset, schema) {
  if (!isObject(preset) || !isObject(preset.parts)) throw new Error("This is not a Cosmic UI preset");
  if (preset.version !== schema.version) {
    throw new Error(`This preset is version ${preset.version}, expected ${schema.version}`);
  }

  const frames = {};
  const rules = [];
  let appears = false;
  const components = [];
  const seen = new Set();
  const rule = (selector, lines) => {
    if (!lines.length) return;
    const same = rules.find((r) => r.selector === selector);
    if (same) same.lines.push(...lines);
    else rules.push({ selector, lines });
  };

  const own = isObject(preset.theme) ? preset.theme : {};
  const color = colorReader(own, schema.theme ?? {});
  const theme = Object.entries(schema.theme ?? {}).flatMap(([key, name]) =>
    own[key] === undefined ? [] : [`${name}: ${hex(own[key], "the theme of this preset")};`],
  );
  // Only by name. One this version doesn't know stays the library's own.
  const fontName = Object.hasOwn(schema.fonts ?? {}, preset.font) ? preset.font : null;
  const font = fontName && schema.fonts[fontName];
  if (font) theme.push(`--font-cosmic: ${font.family};`, `--font-cosmic-size: ${rem(font.textSize)};`);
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
      if (part.stockFrames) frames[slot] = compileFrames(source.frames, part, where, states, color);
      const animation = animationOf(source, schema);
      rule(part.scope, [...compileSizes(part, source, where), ...(animation && part.animation ? [`${part.animation}: ${animation};`] : [])]);
      if (animation && part.appear) {
        appears = true;
        rule(`[data-slot="${slot}"]`, [`${APPEAR_VAR}: ${animation};`]);
      }
      for (const [state, lines] of Object.entries(states)) rule(part.states[state].selector, lines);
    }
  }

  return {
    frames,
    css: [
      ...(appears ? [APPEAR_PROPERTY] : []),
      ...rules.map((r) => `${r.selector} {\n${r.lines.map((l) => `  ${l}`).join("\n")}\n}`),
    ].join("\n\n"),
    font: font
      ? {
          name: font.label,
          package: `@fontsource/${fontName}`,
          imports: font.weights.map((weight) => `@fontsource/${fontName}/${weight}.css`),
        }
      : null,
    components,
    unknown: Object.keys(preset.parts).filter((slot) => !seen.has(slot)),
  };
}
