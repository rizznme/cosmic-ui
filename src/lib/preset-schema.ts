// What a preset can change, per component. Anything that makes, reads or applies
// presets is driven by this list (the CLI gets it from /r/presets.json), so adding
// a setting means adding it here and reading its variable in the component.
//
// A component is made of parts, each one element with a `data-slot` of the same
// name. What a part can change is up to the part; nothing is shared by force.

export type Setting = {
  key: string;
  /** Settings with the same group sit together in the panel. */
  group: string;
  label: string;
  /** Shown in the field when the group already says the rest. */
  short?: string;
  /** The component's own value, in px. */
  default: number;
  min: number;
  max: number;
};

/** A color of the part itself, next to the ones its frames have. */
export type ColorSlot = {
  key: string;
  group: string;
  label: string;
  /** CSS variable a preset sets. */
  var: string;
  /** The component's own color, as CSS. Only used to show it. */
  stock: string;
};

export type PartSchema = {
  label: string;
  /** Its variables start with this. Parts built on Button share Button's. */
  prefix: string;
  /** Where the sizes are set. */
  scope: string;
  /** Looks like that other part until it is edited. */
  inherits?: string;
  /** How many frames the component has colors for, each its own: as many as its designs draw on. Without a design it draws one, a plain box. 0: it has no frames. */
  stockFrames: number;
  /** Looks with colors of their own, and the selector that matches each. */
  states: Record<string, { label: string; selector: string }>;
  slots: ColorSlot[];
  settings: Setting[];
  /** CSS variable the component reads -> the settings that make up its value. */
  vars: Record<string, string[]>;
  /** CSS variable -> the text size it is the line height for, and how many times that. */
  lineHeights: Record<string, [string, number]>;
};

export type ComponentSchema = {
  label: string;
  /** What its states are called, when there is more than one. */
  states?: string;
  parts: Record<string, PartSchema>;
};

// ---------------------------------------------------------------- building blocks

type Fields = Partial<Pick<PartSchema, "slots" | "settings" | "vars" | "lineHeights">>;

const tint = (token: string, percent: number) => `color-mix(in oklab, var(--color-${token}) ${percent}%, transparent)`;

/** One number, one variable. */
const size = (
  name: string,
  key: string,
  group: string,
  label: string,
  value: number,
  [min, max]: [number, number],
  short?: string,
): Fields => ({
  settings: [{ key, group, label, short, default: value, min, max }],
  vars: { [name]: [key] },
});

const padding = (prefix: string, top: number, right: number, bottom: number, left: number, max = 128): Fields => {
  const side = (key: string, short: string, value: number): Setting => ({
    key: `padding${short}`,
    group: "Padding",
    label: `Padding ${key}`,
    short,
    default: value,
    min: 0,
    max,
  });
  return {
    settings: [side("top", "Top", top), side("bottom", "Bottom", bottom), side("left", "Left", left), side("right", "Right", right)],
    vars: {
      [`${prefix}-padding-x`]: ["paddingLeft", "paddingRight"],
      [`${prefix}-padding-y`]: ["paddingTop", "paddingBottom"],
    },
  };
};

const color = (name: string, key: string, group: string, label: string, stock: string): Fields => ({
  slots: [{ key, group, label, var: name, stock }],
});

const text = (prefix: string, value = 11.5, ratio = 1.74): Fields => ({
  slots: [{ key: "text", group: "Text", label: "Text", var: `${prefix}-text-color`, stock: "currentColor" }],
  settings: [{ key: "textSize", group: "Text", label: "Text size", short: "Size", default: value, min: 8, max: 48 }],
  vars: { [`${prefix}-text-size`]: ["textSize"] },
  lineHeights: { [`${prefix}-line-height`]: ["textSize", ratio] },
});

const textGlow = (prefix: string) => color(`${prefix}-glow-color`, "glow", "Text glow", "Glow", "var(--color-primary)");

const glow = (prefix: string, group = "Glow", stock = "var(--color-primary)"): Fields => ({
  slots: [{ key: "glow", group, label: "Glow", var: `${prefix}-glow-color`, stock }],
  settings: [{ key: "glowSize", group, label: "Glow size", short: "Size", default: 20, min: 0, max: 64 }],
  vars: { [`${prefix}-glow-size`]: ["glowSize"] },
});

const one = (selector: string) => ({ default: { label: "Default", selector } });

function part(
  slot: string,
  label: string,
  options: { frames?: number; prefix?: string; scope?: string; inherits?: string; states?: PartSchema["states"] },
  ...fields: Fields[]
): Record<string, PartSchema> {
  const self = `[data-slot="${slot}"]`;
  return {
    [slot]: {
      label,
      prefix: options.prefix ?? `--${slot}`,
      // Button's variables are shared, so a part that uses them sets them on itself only.
      scope: options.scope ?? (options.prefix ? self : ":root"),
      ...(options.inherits ? { inherits: options.inherits } : {}),
      stockFrames: options.frames ?? 0,
      states: options.states ?? one(self),
      slots: fields.flatMap((f) => f.slots ?? []),
      settings: fields.flatMap((f) => f.settings ?? []),
      vars: Object.assign({}, ...fields.map((f) => f.vars)),
      lineHeights: Object.assign({}, ...fields.map((f) => f.lineHeights)),
    },
  };
}

const buttonFields = (): Fields[] => [
  padding("--button", 8, 32, 16, 32),
  size("--button-min-height", "minHeight", "Size", "Min height", 0, [0, 160]),
  // Starts at 0 because icons are spaced with a margin of their own, as in the
  // docs. Anything else would widen that in code that is already there.
  size("--button-gap", "gap", "Size", "Extra icon gap", 0, [0, 48], "Icon gap"),
  text("--button"),
  {
    slots: [{ key: "glow", group: "Hover glow", label: "Glow", var: "--button-glow-color", stock: "var(--color-glow)" }],
    settings: [
      { key: "glowSize", group: "Hover glow", label: "Glow size", short: "Size", default: 7, min: 0, max: 48 },
      { key: "glowOffset", group: "Hover glow", label: "Glow offset", short: "Offset", default: 9, min: -32, max: 32 },
    ],
    vars: { "--button-glow": ["glowOffset", "glowSize"] },
  },
];

const buttonVariant = (label: string, key: string) => ({ label, selector: `[data-button="${key}"]` });

const closeButton = (slot: string, side: number) =>
  part(slot, "Close", { frames: 1, prefix: "--button" }, padding(`--${slot}`, 6, side, 9, side, 48));

const listItem = (slot: string) =>
  part(
    slot,
    "Item",
    {},
    size(`--${slot}-padding-x`, "paddingX", "Padding", "Padding sides", 12, [0, 48], "Sides"),
    size(`--${slot}-padding-y`, "paddingY", "Padding", "Padding top and bottom", 2, [0, 32], "Top, bottom"),
    text(`--${slot}`),
    color(`--${slot}-fill-color`, "fill", "Highlight", "Highlight fill", tint("primary", 10)),
    color(`--${slot}-line-color`, "line", "Highlight", "Highlight border", tint("primary", 30)),
  );

const dropdown = (slot: string, gap: number, ...pad: [number, number, number, number]) =>
  part(
    slot,
    "Dropdown",
    { frames: 4 },
    size(`--${slot}-gap`, "gap", "Spacing", "Gap to trigger", gap, [0, 64], "To trigger"),
    size(`--${slot}-item-gap`, "itemGap", "Spacing", "Gap between items", 10, [0, 48], "Items"),
    padding(`--${slot}`, ...pad),
    size(`--${slot}-min-width`, "minWidth", "Size", "Min width", 0, [0, 640]),
  );

const title = (slot: string, value = 11.5, ratio = 1.74) =>
  part(slot, "Title", {}, text(`--${slot}`, value, ratio), textGlow(`--${slot}`));

const description = (slot: string) =>
  part(slot, "Description", {}, size(`--${slot}-gap`, "gap", "Spacing", "Gap to title", 8, [0, 64], "To title"), text(`--${slot}`));

const onOff = (slot: string) => ({
  off: { label: "Off", selector: `[data-slot="${slot}"][data-state="unchecked"]` },
  on: { label: "On", selector: `[data-slot="${slot}"][data-state="checked"]` },
});

// ---------------------------------------------------------------- components

export const schemas: Record<string, ComponentSchema> = {
  button: {
    label: "Button",
    states: "Variant",
    parts: part(
      "button",
      "Button",
      {
        frames: 2,
        prefix: "--button",
        scope: "[data-button]",
        states: {
          default: buttonVariant("Default", "default"),
          accent: buttonVariant("Accent", "accent"),
          destructive: buttonVariant("Destructive", "destructive"),
          secondary: buttonVariant("Secondary", "secondary"),
          success: buttonVariant("Success", "success"),
        },
      },
      ...buttonFields(),
    ),
  },
  card: {
    label: "Card",
    parts: {
      ...part("card", "Box", { frames: 2 }, padding("--card", 24, 28, 24, 28), glow("--card", "Glow", tint("primary", 25))),
      ...title("card-title"),
      ...description("card-description"),
    },
  },
  input: {
    label: "Input",
    parts: part("input", "Input", { frames: 1 }, padding("--input", 8, 32, 11, 32), text("--input"), glow("--input")),
  },
  textarea: {
    label: "Textarea",
    parts: part(
      "textarea",
      "Textarea",
      { frames: 1 },
      padding("--textarea", 8, 32, 11, 32),
      size("--textarea-min-height", "minHeight", "Size", "Min height", 67, [32, 480]),
      text("--textarea"),
      glow("--textarea"),
    ),
  },
  select: {
    label: "Select",
    parts: {
      ...part(
        "select-trigger",
        "Trigger",
        { frames: 2, prefix: "--button", inherits: "button" },
        ...buttonFields(),
        size("--select-trigger-min-width", "minWidth", "Size", "Min width", 220, [0, 640]),
      ),
      ...dropdown("select-content", 6, 28, 24, 28, 24),
      ...listItem("select-item"),
    },
  },
  combobox: {
    label: "Combobox",
    parts: {
      ...part(
        "combobox-trigger",
        "Trigger",
        { frames: 2, prefix: "--button", inherits: "button" },
        ...buttonFields(),
        size("--combobox-trigger-min-width", "minWidth", "Size", "Min width", 220, [0, 640]),
      ),
      ...dropdown("combobox-content", 8, 16, 24, 28, 24),
      ...part(
        "combobox-input",
        "Search",
        {},
        padding("--combobox-input", 10, 24, 12, 44),
        size("--combobox-input-icon-offset", "iconOffset", "Size", "Icon from left", 20, [0, 96]),
        text("--combobox-input"),
        color("--combobox-input-line-color", "line", "Divider", "Divider", tint("primary", 30)),
      ),
      ...listItem("combobox-item"),
    },
  },
  menu: {
    label: "Menu",
    parts: {
      ...part("menu-trigger", "Trigger", { frames: 2, prefix: "--button", inherits: "button" }, ...buttonFields()),
      ...dropdown("menu-content", 6, 28, 24, 28, 24),
      ...listItem("menu-item"),
    },
  },
  dialog: {
    label: "Dialog",
    parts: {
      ...part(
        "dialog-content",
        "Window",
        { frames: 5 },
        padding("--dialog-content", 44, 56, 56, 56),
        size("--dialog-content-max-width", "maxWidth", "Size", "Max width", 512, [160, 1200]),
        color("--dialog-content-glow-color", "glow", "Glow", "Glow", tint("primary", 50)),
      ),
      ...title("dialog-title", 15.5, 1.677),
      ...description("dialog-description"),
      ...closeButton("dialog-close", 20),
    },
  },
  alert: {
    label: "Alert",
    parts: {
      ...part("alert", "Box", { frames: 3 }, padding("--alert", 32, 40, 26, 40), glow("--alert")),
      ...title("alert-title"),
      ...description("alert-description"),
      ...closeButton("alert-close", 20),
    },
  },
  toast: {
    label: "Toast",
    parts: {
      ...part("toast", "Box", { frames: 2 }, padding("--toast", 24, 40, 24, 40)),
      ...title("toast-title"),
      ...description("toast-description"),
      ...closeButton("toast-close", 16),
    },
  },
  tabs: {
    label: "Tabs",
    parts: {
      ...part(
        "tabs-trigger",
        "All tabs",
        { prefix: "--button" },
        padding("--button", 8, 32, 16, 32),
        size("--tabs-trigger-overlap", "overlap", "Spacing", "Overlap between tabs", 16, [-32, 64], "Overlap"),
        size("--tabs-trigger-inset", "inset", "Spacing", "Space before the first tab", 24, [0, 128], "Before first"),
        text("--button"),
        glow("--tabs-trigger", "Selected glow"),
      ),
      ...part("tabs-trigger-first", "First tab", {
        frames: 2,
        prefix: "--button",
        states: one('[data-slot="tabs-trigger"]:first-of-type'),
      }),
      ...part("tabs-trigger-middle", "Middle tab", {
        frames: 2,
        prefix: "--button",
        states: one('[data-slot="tabs-trigger"]:not(:first-of-type):not(:last-of-type)'),
      }),
      ...part("tabs-trigger-last", "Last tab", {
        frames: 2,
        prefix: "--button",
        states: one('[data-slot="tabs-trigger"]:last-of-type'),
      }),
      ...part(
        "tabs-content",
        "Panel",
        { frames: 2 },
        padding("--tabs-content", 20, 40, 40, 40),
        size("--tabs-content-gap", "gap", "Spacing", "Gap to tabs", 8, [0, 64], "To tabs"),
        size("--tabs-content-min-height", "minHeight", "Size", "Min height", 200, [0, 800]),
      ),
    },
  },
  accordion: {
    label: "Accordion",
    parts: {
      ...part(
        "accordion-item",
        "Item",
        { frames: 2 },
        padding("--accordion-item", 12, 24, 20, 24),
        size("--accordion-item-gap", "gap", "Spacing", "Gap between items", 12, [0, 64], "Items"),
        glow("--accordion-item", "Open glow"),
      ),
      ...part("accordion-trigger", "Title", {}, text("--accordion-trigger"), textGlow("--accordion-trigger")),
      ...part(
        "accordion-content",
        "Content",
        {},
        size("--accordion-content-gap", "gap", "Spacing", "Gap to title", 4, [0, 64], "To title"),
        text("--accordion-content"),
      ),
    },
  },
  checkbox: {
    label: "Checkbox",
    parts: part(
      "checkbox",
      "Box",
      { frames: 1 },
      size("--checkbox-size", "size", "Size", "Box size", 20, [8, 96], "Box"),
      size("--checkbox-check-size", "checkSize", "Size", "Check size", 24, [4, 96], "Check"),
      size("--checkbox-label-gap", "labelGap", "Spacing", "Gap to label", 14, [0, 64], "To label"),
      color("--checkbox-check-color", "check", "Check", "Check", tint("primary", 80)),
      glow("--checkbox", "Checked glow"),
    ),
  },
  "radio-group": {
    label: "Radio Group",
    parts: {
      ...part(
        "radio",
        "Box",
        { frames: 1 },
        size("--radio-size", "size", "Size", "Box size", 20, [8, 96], "Box"),
        size("--radio-label-gap", "labelGap", "Spacing", "Gap to label", 14, [0, 64], "To label"),
        size("--radio-item-gap", "itemGap", "Spacing", "Gap between items", 12, [0, 64], "Items"),
        glow("--radio", "Selected glow"),
      ),
      ...part("radio-dot", "Dot", { frames: 1 }, size("--radio-dot-size", "size", "Size", "Dot size", 12, [4, 96], "Dot")),
    },
  },
  switch: {
    label: "Switch",
    states: "State",
    parts: {
      ...part(
        "switch",
        "Track",
        { frames: 1, states: onOff("switch") },
        size("--switch-width", "width", "Size", "Track width", 56, [24, 240], "Width"),
        size("--switch-height", "height", "Size", "Track height", 24, [12, 120], "Height"),
        size("--switch-padding", "padding", "Spacing", "Inside the track", 4, [0, 32], "Inside"),
        size("--switch-label-gap", "labelGap", "Spacing", "Gap to label", 16, [0, 64], "To label"),
      ),
      ...part(
        "switch-thumb",
        "Thumb",
        { frames: 1, states: onOff("switch-thumb") },
        size("--switch-thumb-height", "height", "Size", "Thumb height", 14, [4, 120], "Height"),
        glow("--switch-thumb", "Glow when on"),
      ),
    },
  },
};


// ---------------------------------------------------------------- square ones
// Drawn as a plain box until a style gives them a shape of their own.

const box = (slot: string, label: string, states?: PartSchema["states"]) => part(slot, label, { frames: 1, states });
const selectedOrNot = (slot: string) => ({
  default: { label: "Default", selector: `[data-slot="${slot}"]` },
  selected: { label: "Selected", selector: `[data-slot="${slot}"][data-selected]` },
});

Object.assign(schemas, {
  "alert-dialog": { label: "Alert Dialog", parts: box("alert-dialog-content", "Window") },
  sheet: { label: "Sheet", parts: box("sheet-content", "Panel") },
  "date-picker": {
    label: "Date Picker",
    parts: { ...box("date-picker-control", "Field"), ...box("date-picker-content", "Calendar") },
  },
  "number-input": { label: "Number Input", parts: box("number-input-control", "Field") },
  pagination: { label: "Pagination", states: "State", parts: box("pagination-item", "Page", selectedOrNot("pagination-item")) },
  "button-group": { label: "Button Group", parts: box("button-group", "Group") },
  breadcrumb: { label: "Breadcrumb", parts: box("breadcrumb", "Trail") },
  avatar: { label: "Avatar", parts: box("avatar", "Avatar") },
  table: { label: "Table", parts: box("table", "Table") },
  "button-01": { label: "Outline Button", parts: box("button-01", "Button") },
  "button-02": { label: "Ghost Button", parts: box("button-02", "Button") },
  "button-03": { label: "Solid Button", parts: box("button-03", "Button") },
} satisfies Record<string, ComponentSchema>);

export const PRESET_VERSION = 1;

export const partSchemas: Record<string, PartSchema> = Object.assign(
  {},
  ...Object.values(schemas).map((c) => c.parts),
);

/** Colors everything is built on, by the name they have in a preset's `theme`. */
export const themeColors = {
  primary: "--color-primary",
  accent: "--color-accent",
  destructive: "--color-destructive",
  success: "--color-success",
  background: "--color-background",
  foreground: "--color-foreground",
};

export type Font = {
  label: string;
  family: string;
  /** On npm as @fontsource/<key>. */
  weights: number[];
  /** For the text around the components, in px. Narrow fonts need more to read as well. */
  textSize: number;
};

/** Fonts a preset can ask for by name. Orbitron is the one the library is drawn with. */
export const fonts: Record<string, Font> = {
  orbitron: { label: "Orbitron", family: '"Orbitron", sans-serif', weights: [400, 600, 700], textSize: 11.5 },
  "chakra-petch": { label: "Chakra Petch", family: '"Chakra Petch", sans-serif', weights: [400, 600, 700], textSize: 13.5 },
  rajdhani: { label: "Rajdhani", family: '"Rajdhani", sans-serif', weights: [500, 600, 700], textSize: 15.5 },
  oxanium: { label: "Oxanium", family: '"Oxanium", sans-serif', weights: [400, 600, 700], textSize: 13.5 },
  "exo-2": { label: "Exo 2", family: '"Exo 2", sans-serif', weights: [400, 600, 700], textSize: 13.5 },
  "share-tech-mono": { label: "Share Tech Mono", family: '"Share Tech Mono", monospace', weights: [400], textSize: 13.5 },
};

/** What /r/presets.json serves, and what compilePreset expects. */
export const presetSchema = { version: PRESET_VERSION, theme: themeColors, fonts, components: schemas };
