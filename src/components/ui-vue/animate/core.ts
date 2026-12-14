// Sci-fi entrances: an element arrives the way an old terminal draws it, in
// hard steps instead of eased tweens. Blinks, glitches, a smear, a wireframe
// that fills in, pixels that build up.
//
// Framework-free. The `Animate` component is a thin wrapper around
// `animate()`, and the React and Vue copies of this file are identical.
//
// Runs on the Web Animations API, so it needs no stylesheet, and leaves
// nothing behind: when it ends every animation is cancelled and every overlay
// it added is removed, so the element is exactly as it was.

export const animatePresets = [
  "blinky",
  "glitch",
  "trail",
  "stroke-n-fill",
  "shuffle",
  "crash-n-blink",
  "slide-n-blink",
  "color-flash",
  "build-on",
] as const;

export type AnimatePreset = (typeof animatePresets)[number];

export type AnimateOptions = {
  /**
   * "in" draws it on. "out" plays the same steps backwards and leaves it
   * hidden, for an exit; it stays hidden until the next animate() on it or
   * cancel(), which is when you would unmount it anyway.
   */
  direction?: "in" | "out";
  /** Milliseconds before it starts. On the way in it stays hidden until then. */
  delay?: number;
  /** Milliseconds it runs. Each preset has its own default, around 600 in and 420 out. */
  duration?: number;
  /** The colours "color-flash" goes through, any CSS colour or var(). */
  colors?: string[];
};

export type AnimateHandle = {
  /** Resolves true when it ran to the end, false when it was cancelled. Never rejects. */
  finished: Promise<boolean>;
  /** Stops it and puts the element back as it was. */
  cancel: () => void;
};

type Box = {
  el: HTMLElement;
  w: number;
  h: number;
  color: string;
  options: AnimateOptions;
  /** The outlines Frame drew inside it, already drawn at their real size. */
  frames: SVGSVGElement[];
  /** A filter that paints everything opaque in the element one flat colour. */
  flood: (color: string) => string;
};

type Track = {
  /** What to animate: the element itself, elements inside it, or an overlay on top of it. */
  target: "self" | Element[] | Partial<CSSStyleDeclaration>;
  /** One entry per step. Each holds until the next; the last is where it lands. */
  frames: Keyframe[];
};

type Preset = { duration: number; tracks: (box: Box) => Track[] };

const REST: Keyframe = { opacity: 1, transform: "none", filter: "none" };
const HIDDEN: Keyframe = { opacity: 1, visibility: "hidden" };
const SHOWN: Keyframe = { opacity: 1, visibility: "visible" };

/** Red, blue, green, purple: the default run of "color-flash". */
const FLASH = ["#ff2a3d", "#0aa2ff", "#14d64a", "#8b2cf5"];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const rand = (min: number, max: number) => min + Math.random() * (max - min);

function svg(w: number, h: number, body: string, extra = "") {
  const src = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra}>${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(src)}")`;
}

/** A rectangle with horizontal bands cut into its sides, like a torn signal. */
function torn({ w, h }: Box) {
  const bands = 5;
  const cut = w * 0.35;
  const ys = [0];
  for (let i = 1; i < bands; i++) ys.push(Math.round((h * i) / bands + rand(-h / 12, h / 12)));
  ys.push(h);

  const right: string[] = [];
  const left: string[] = [];
  for (let i = 0; i < bands; i++) {
    const r = Math.random() < 0.5 ? 0 : rand(0, cut);
    const l = Math.random() < 0.5 ? 0 : rand(0, cut);
    right.push(`${w - r}px ${ys[i]}px`, `${w - r}px ${ys[i + 1]}px`);
    left.unshift(`${l}px ${ys[i + 1]}px`, `${l}px ${ys[i]}px`);
  }
  return `polygon(${[...right, ...left].join(", ")})`;
}

/** One frame's shape, as a mask: what it fills, and the lines it only strokes. */
function shapeOf(frame: SVGSVGElement) {
  const { width: w, height: h } = frame.getBoundingClientRect();
  const body = [...frame.querySelectorAll("path")]
    .map((p) => {
      const filled = getComputedStyle(p).fill !== "none";
      return `<path d="${p.getAttribute("d")}" fill="${filled ? "#fff" : "none"}" stroke="#fff"/>`;
    })
    .join("");
  return svg(w, h, body);
}

/** Line textures for "shuffle", in the colour of the outline they fill. */
const textures = (c: string) => [
  `repeating-linear-gradient(45deg, ${c} 0 1.5px, transparent 1.5px 5px)`,
  `repeating-linear-gradient(-45deg, ${c} 0 1.5px, transparent 1.5px 4px)`,
  `repeating-linear-gradient(0deg, ${c} 0 1px, transparent 1px 3px)`,
  `repeating-linear-gradient(45deg, ${c} 0 2.5px, transparent 2.5px 4.5px)`,
  `repeating-linear-gradient(90deg, ${c} 0 1px, transparent 1px 3px)`,
];

/** The masks for "build-on": a grid of cells switched on in random order. */
function pixelMasks({ w, h }: Box, steps: number) {
  const cell = clamp(Math.min(w, h) / 4, 6, 40);
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const order = Array.from({ length: cols * rows }, (_, i) => i).sort(() => Math.random() - 0.5);

  const masks: string[] = [];
  for (let s = 1; s <= steps; s++) {
    const shown = Math.ceil((order.length * s) / (steps + 1));
    const fresh = Math.ceil(order.length / (steps + 1));
    // The cells that just came on show at half strength for a step, which is
    // the flicker that keeps it from reading as a plain dissolve.
    const rects = order
      .slice(0, shown)
      .map((i, n) => {
        const half = n >= shown - fresh ? ' fill-opacity=".45"' : "";
        return `<rect x="${i % cols}" y="${Math.floor(i / cols)}" width="1" height="1"${half}/>`;
      })
      .join("");
    masks.push(
      svg(cols, rows, `<g fill="#fff">${rects}</g>`, ' preserveAspectRatio="none" shape-rendering="crispEdges"'),
    );
  }
  return masks;
}

const presets: Record<AnimatePreset, Preset> = {
  blinky: {
    duration: 520,
    tracks: () => [
      { target: "self", frames: [...[0, 1, 0, 0.6, 0, 1, 0.3].map((opacity) => ({ opacity })), REST] },
    ],
  },

  glitch: {
    duration: 640,
    tracks: (box) => {
      const dx = Math.min(box.w * 0.12, 18);
      const frame = (clipPath: string, x: number, opacity = 1) => ({
        opacity,
        clipPath,
        transform: `translateX(${x}px)`,
      });
      const whole = "inset(0px)";
      return [
        {
          target: "self",
          frames: [
            frame(whole, 0, 0),
            frame(torn(box), -dx),
            frame(torn(box), dx * 0.5),
            frame(whole, 0),
            frame(torn(box), -dx * 0.4),
            frame(whole, 0),
            frame(whole, 0),
            frame(torn(box), dx * 0.3),
            { ...REST, clipPath: whole },
          ],
        },
      ];
    },
  },

  trail: {
    duration: 380,
    tracks: ({ w }) => {
      // Comes in from the left in one direction, as measured off the
      // reference: the tail stays put while the head runs to where it lands,
      // then the tail is pulled in behind it. `head` and `tail` are its right
      // and left edges, as a share of its own width (0 = left, 1 = right).
      // The tail starts up to 1.9 widths back, capped so a wide card trails
      // no further than a small icon.
      const back = Math.min(w * 1.9, 120) / w;
      const frame = (tail: number, head: number, light: number, opacity = 1) => ({
        opacity,
        transformOrigin: "left center",
        transform: `translateX(${tail * w}px) scale(${head - tail}, ${head < 0.9 ? 0.93 : 1})`,
        filter: `brightness(${light})`,
      });
      return [
        {
          target: "self",
          frames: [
            // The held first step has no transform: see "frames" in animate().
            { opacity: 0, transformOrigin: "left center", transform: "none", filter: "none" },
            frame(-back, 0.42, 0.2),
            frame(-back, 0.83, 0.35),
            frame(-back, 0.88, 0.5),
            frame(-back * 0.57, 0.92, 0.63),
            frame(-back * 0.09, 0.95, 0.75),
            frame(-back * 0.03, 0.97, 0.9),
            { ...REST, transformOrigin: "left center" },
          ],
        },
      ];
    },
  },

  "stroke-n-fill": {
    duration: 680,
    tracks: ({ frames, color }) => {
      const steps = [HIDDEN, HIDDEN, HIDDEN, HIDDEN, HIDDEN, HIDDEN, SHOWN, SHOWN];
      // Its own frames: their outline first, then their fill comes in, then
      // what is inside. The element is hidden and each frame <svg> shown on
      // its own (a child can be visible in a hidden parent). fill-opacity is
      // inherited from the <svg>, so it holds even when the renderer redraws
      // the paths underneath.
      if (frames.length) {
        const svg = (shown: boolean, fillOpacity: number) => ({ visibility: shown ? "visible" : "hidden", fillOpacity });
        return [
          { target: "self", frames: steps },
          {
            target: frames,
            frames: [svg(false, 0), svg(true, 0), svg(false, 0), svg(true, 0), svg(true, 0.45), svg(true, 1), svg(true, 1), svg(true, 1)],
          },
        ];
      }
      // No frame (a plain box): an outline of its box stands in.
      return [
        {
          target: "self",
          frames: [HIDDEN, HIDDEN, HIDDEN, { ...SHOWN, opacity: 0.45 }, HIDDEN, { ...SHOWN, opacity: 0.45 }, SHOWN, SHOWN],
        },
        {
          target: { boxShadow: `inset 0 0 0 1px ${color}` },
          frames: [1, 0, 1, 0, 1, 0, 0].map((opacity) => ({ opacity })).concat({ opacity: 0 }),
        },
      ];
    },
  },

  shuffle: {
    duration: 640,
    tracks: ({ el, frames, color }) => {
      // Its own outline, filled with one line texture after another, then
      // what is inside. Nothing of its own colour: the lines take the
      // outline's.
      const looks = (c: string) => [
        ...textures(c).map((backgroundImage) => ({ opacity: 1, backgroundImage })),
        { opacity: 0, backgroundImage: "none" },
        { opacity: 0, backgroundImage: "none" },
      ];
      const self: Track = { target: "self", frames: [HIDDEN, HIDDEN, HIDDEN, HIDDEN, HIDDEN, SHOWN, SHOWN] };
      // No frame (a plain box): the textures fill its box.
      if (!frames.length) return [self, { target: {}, frames: looks(color) }];

      const base = el.getBoundingClientRect();
      const outline = { visibility: "visible", fillOpacity: 0 };
      return [
        self,
        // The outline stays on, emptied, under the texture.
        { target: frames, frames: [outline, outline, outline, outline, outline, SHOWN, SHOWN] },
        ...frames.map((frame): Track => {
          const r = frame.getBoundingClientRect();
          const mask = shapeOf(frame);
          const stroke = getComputedStyle(frame.querySelector("path") ?? frame).stroke;
          return {
            target: {
              inset: "auto",
              left: `${r.left - base.left}px`,
              top: `${r.top - base.top}px`,
              width: `${r.width}px`,
              height: `${r.height}px`,
              backgroundSize: "auto",
              backgroundRepeat: "repeat",
              maskImage: mask,
              maskSize: "100% 100%",
              maskRepeat: "no-repeat",
              webkitMaskImage: mask,
              webkitMaskSize: "100% 100%",
              webkitMaskRepeat: "no-repeat",
            } as Partial<CSSStyleDeclaration>,
            frames: looks(stroke && stroke !== "none" ? stroke : color),
          };
        }),
      ];
    },
  },

  "crash-n-blink": {
    duration: 660,
    tracks: ({ w, h }) => {
      // Lands from up close. A big card only overshoots by ~80px a side.
      const big = 1 + Math.min(0.7, 80 / Math.max(w, h));
      const frame = (scale: number, light: number, opacity = 1) => ({
        opacity,
        transform: `scale(${scale})`,
        filter: `brightness(${light})`,
      });
      return [
        {
          target: "self",
          frames: [
            // The held first step has no transform: see "frames" in animate().
            frame(1, 1, 0),
            frame(big, 0.45),
            frame(big, 0.7),
            frame(1, 1, 0),
            frame(1, 0.55),
            frame(1, 1, 0),
            REST,
          ],
        },
      ];
    },
  },

  "slide-n-blink": {
    duration: 640,
    tracks: ({ h }) => {
      const d = Math.min(h * 0.6, 16);
      const frame = (k: number, light: number, opacity: number) => ({
        opacity,
        transform: `translateY(${d * k}px)`,
        filter: `brightness(${light})`,
      });
      return [
        {
          target: "self",
          frames: [
            frame(1, 0.5, 0),
            frame(1, 0.5, 0.6),
            frame(0.6, 0.5, 0),
            frame(0.3, 0.7, 1),
            frame(0, 1, 0),
            REST,
          ],
        },
      ];
    },
  },

  "color-flash": {
    duration: 600,
    tracks: ({ flood, options }) => {
      const colors = (options.colors?.length ? options.colors : FLASH).map(flood);
      return [
        {
          target: "self",
          frames: [{ opacity: 0, filter: colors[0] }, ...colors.map((filter) => ({ opacity: 1, filter })), REST],
        },
      ];
    },
  },

  "build-on": {
    duration: 720,
    tracks: (box) => {
      const masks = pixelMasks(box, 6);
      const frame = (mask: string) => ({
        opacity: 1,
        maskImage: mask,
        maskSize: "100% 100%",
        maskRepeat: "no-repeat",
        webkitMaskImage: mask,
        webkitMaskSize: "100% 100%",
        webkitMaskRepeat: "no-repeat",
      });
      return [{ target: "self", frames: [{ ...REST, opacity: 0 }, ...masks.map(frame), REST] }];
    },
  },
};

/**
 * Spreads the frames evenly and makes each one hold until the next, so it
 * moves in hard steps the way a screen redraws, not in a smooth tween.
 */
function stepped(frames: Keyframe[]): Keyframe[] {
  const last = frames.length - 1;
  return frames.map((f, i) => ({ ...f, offset: i / last, easing: "step-end" }));
}

const running = new WeakMap<HTMLElement, AnimateHandle>();

const reducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays an entrance, or with `direction: "out"` an exit, on an element.
 *
 * Starting a new one on the same element stops the one before. With reduced
 * motion turned on it does nothing and finishes at once: most of these blink,
 * and a blink is exactly what that setting asks to be spared.
 */
export function animate(el: HTMLElement, preset: AnimatePreset, options: AnimateOptions = {}): AnimateHandle {
  running.get(el)?.cancel();

  const def = presets[preset];
  if (!def || typeof el.animate !== "function" || reducedMotion()) {
    return { finished: Promise.resolve(true), cancel: () => {} };
  }

  const style = getComputedStyle(el);
  const overlays: Element[] = [];

  // SVG filters only work by reference to one in the same document, so the
  // ones "color-flash" needs live in a hidden <svg> for as long as it runs.
  let defs: SVGDefsElement | undefined;
  const flood = (color: string) => {
    if (!defs) {
      const ns = "http://www.w3.org/2000/svg";
      const host = document.createElementNS(ns, "svg");
      host.setAttribute("aria-hidden", "true");
      host.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
      defs = host.appendChild(document.createElementNS(ns, "defs"));
      document.body.appendChild(host);
      overlays.push(host);
    }
    const id = `cosmic-flood-${Math.random().toString(36).slice(2)}`;
    // flood-color set as a style, so a var(--color-primary) resolves too.
    defs.insertAdjacentHTML(
      "beforeend",
      `<filter id="${id}" color-interpolation-filters="sRGB"><feFlood style="flood-color:${color}"/>` +
        `<feComposite in2="SourceAlpha" operator="in"/></filter>`,
    );
    return `url(#${id})`;
  };

  // Frame sizes its outline with getBoundingClientRect(), which a transform
  // skews, and redraws whenever its box is resized. So: drawn now, before
  // anything moves; every preset's first (held) step leaves the size alone,
  // so a redraw that lands then still measures the real size; and drawn
  // again at the end.
  const frames = [...el.querySelectorAll<SVGSVGElement>("svg[data-frame-paths]")];
  const redraw = () => frames.forEach((f) => (f as unknown as { render?: () => void }).render?.());
  redraw();

  const box: Box = {
    el,
    w: el.offsetWidth,
    h: el.offsetHeight,
    color: style.color,
    options,
    frames: frames.filter((f) => f.getBoundingClientRect().width > 0),
    flood,
  };

  // Overlays sit inside the element, so it has to be their containing block.
  const restorePosition = style.position === "static" ? el.style.position : null;
  if (restorePosition !== null) el.style.position = "relative";

  const out = options.direction === "out";
  const timing: KeyframeAnimationOptions = {
    // Exits run quicker: whoever closed it has already moved on.
    duration: options.duration ?? (out ? Math.round(def.duration * 0.7) : def.duration),
    delay: options.delay ?? 0,
    direction: out ? "reverse" : "normal",
    // In: hold the first (hidden) frame through the delay. Out: also hold
    // that frame after the end, so it does not pop back before it unmounts.
    fill: out ? "both" : "backwards",
  };

  const animations = def.tracks(box).flatMap(({ target, frames }) => {
    if (Array.isArray(target)) {
      // Elements of its own, such as its frames: they hold their first frame
      // through the delay like the element does.
      return target.map((node) => node.animate(stepped(frames), timing));
    }
    let node = el;
    if (target !== "self") {
      node = document.createElement("span");
      node.setAttribute("aria-hidden", "true");
      Object.assign(node.style, {
        position: "absolute",
        inset: "0",
        pointerEvents: "none",
        opacity: "0",
        visibility: "visible",
        backgroundRepeat: "no-repeat",
        backgroundSize: "100% 100%",
        ...target,
      });
      el.appendChild(node);
      overlays.push(node);
    }
    // Only the element holds its first frame through the delay. An overlay
    // waits at its own opacity 0, or it would show before its turn.
    return node.animate(stepped(frames), node === el ? timing : { ...timing, fill: "none" });
  });

  let done = false;
  const cleanup = () => {
    if (done) return;
    done = true;
    animations.forEach((a) => a.cancel());
    overlays.forEach((o) => o.remove());
    if (restorePosition !== null) el.style.position = restorePosition;
    redraw();
    if (running.get(el) === handle) running.delete(el);
  };

  const handle: AnimateHandle = {
    finished: Promise.all(animations.map((a) => a.finished)).then(
      () => {
        // An exit keeps the element hidden until it is unmounted or played
        // again, both of which end up in cancel(). Its overlays can go now.
        if (out) overlays.forEach((o) => o.remove());
        else cleanup();
        return true;
      },
      () => {
        cleanup();
        return false;
      },
    ),
    cancel: cleanup,
  };
  running.set(el, handle);
  return handle;
}

/**
 * For something another script moves and fades as it comes and goes, such as
 * a toast sliding in from the edge: stops its transitions, so a preset played
 * inside it is the only motion. With `pin` it also stays exactly where it is
 * now and fully opaque, for the way out. Returns a function that lets go.
 */
export function holdStill(el: HTMLElement, pin = false): () => void {
  const before = {
    transition: el.style.transition,
    translate: el.style.translate,
    scale: el.style.scale,
    opacity: el.style.opacity,
  };
  if (pin) {
    const now = getComputedStyle(el);
    el.style.translate = now.translate;
    el.style.scale = now.scale;
    el.style.opacity = "1";
  }
  el.style.transition = "none";

  let released = false;
  return () => {
    if (released) return;
    released = true;
    Object.assign(el.style, before);
  };
}

/**
 * The preset a design gives a part, read off the page: a design sets it as a
 * CSS variable (`--menu-content-animation: glitch`), like its sizes and colours.
 * Anything that isn't a preset's name, `none` included, means none.
 */
export function presetFrom(el: Element, cssVar: string): AnimatePreset | undefined {
  const value = getComputedStyle(el).getPropertyValue(cssVar).trim();
  return (animatePresets as readonly string[]).includes(value) ? (value as AnimatePreset) : undefined;
}

/**
 * The variable a design sets on a part to give it an entrance, on the part's
 * own element: `[data-slot="button"] { --cosmic-appear: glitch }`. Registered
 * as not inherited, so a Card's never reaches the Button inside it.
 */
export const APPEAR_VAR = "--cosmic-appear";

let watching = false;

/**
 * Plays each part's entrance, once, the first time it comes into view: every
 * element with a `data-slot` and a preset on APPEAR_VAR, now and as they are
 * added. Frame starts it, so any component drawn with one takes part. Calling
 * it again does nothing.
 */
export function watchAppear() {
  if (watching || typeof document === "undefined" || typeof IntersectionObserver === "undefined") return;
  watching = true;

  const seen = new WeakSet<Element>();
  const held = new WeakMap<Element, Animation>();

  const io = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        io.unobserve(target);
        held.get(target)?.cancel();
        const preset = presetFrom(target, APPEAR_VAR);
        if (preset && target instanceof HTMLElement) animate(target, preset);
      }
    },
    { rootMargin: "0px 0px -5% 0px" },
  );

  const check = (el: Element) => {
    if (seen.has(el) || !(el instanceof HTMLElement) || typeof el.animate !== "function") return;
    seen.add(el);
    const preset = presetFrom(el, APPEAR_VAR);
    if (!preset || reducedMotion()) return;
    // Where the variable is inherited after all (a browser without
    // @property), the part it is set on plays it, not everything inside.
    const parent = el.parentElement;
    if (parent && presetFrom(parent, APPEAR_VAR) === preset) return;
    // Hidden until it plays, so it never shows for a frame before. Without an
    // end, so Frame's renderer doesn't keep redrawing for it.
    held.set(el, el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: Infinity }));
    io.observe(el);
  };
  const scan = (root: ParentNode) => {
    if (root instanceof Element && root.hasAttribute("data-slot")) check(root);
    root.querySelectorAll("[data-slot]").forEach(check);
  };

  scan(document);
  new MutationObserver((records) => {
    for (const record of records) record.addedNodes.forEach((node) => node instanceof Element && scan(node));
  }).observe(document.documentElement, { childList: true, subtree: true });
}
