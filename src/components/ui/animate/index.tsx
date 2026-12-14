import { useEffect, useLayoutEffect, useRef, useState, type ElementType, type HTMLAttributes } from "react";
import { animate, animatePresets, holdStill, presetFrom, watchAppear, APPEAR_VAR, type AnimateHandle, type AnimateOptions, type AnimatePreset } from "./core";

type AnimateProps = HTMLAttributes<HTMLElement> & {
  /** Which preset to play. */
  preset: AnimatePreset;
  /**
   * Whether it is there. Turning it false plays the preset backwards, then
   * removes what it wraps; turning it true again plays it in.
   */
  show?: boolean;
  /** Milliseconds before it starts. Stagger a list by giving each a bigger one. */
  delay?: number;
  /** Milliseconds it runs. Each preset has its own default, around 600 in and 420 out. */
  duration?: number;
  /** The colours "color-flash" goes through, any CSS colour or var(). */
  colors?: string[];
  /** "visible" waits until it scrolls into view; "mount" plays at once. */
  trigger?: "visible" | "mount";
  /** The tag to render. A block-level div unless you say otherwise. */
  as?: ElementType;
  /** After it has played in or out to the end. */
  onFinish?: (direction: "in" | "out") => void;
};

/**
 * Plays a sci-fi preset on whatever it wraps: in when it appears, out when
 * `show` turns false.
 *
 * Plays in again whenever `preset`, `delay` or `duration` change; to replay
 * with the same ones, change its `key`.
 */
function Animate({
  preset,
  show = true,
  delay,
  duration,
  colors,
  trigger = "visible",
  as: Tag = "div",
  onFinish,
  style,
  children,
  ...rest
}: AnimateProps) {
  const ref = useRef<HTMLElement>(null);
  // Still in the page: stays true through the way out.
  const [mounted, setMounted] = useState(show);
  // Hidden until it plays in, so it never shows for a frame before it enters.
  const [started, setStarted] = useState(false);
  const finish = useRef(onFinish);
  finish.current = onFinish;
  // By value: a new array literal on every render must not replay it.
  const colorKey = colors?.join("|");

  if (show && !mounted) setMounted(true);

  useEffect(() => {
    if (!show) return;
    const el = ref.current;
    if (!el) return;
    const options: AnimateOptions = { delay, duration, colors: colorKey?.split("|") };

    let handle: AnimateHandle | undefined;
    const play = () => {
      handle = animate(el, preset, options);
      setStarted(true);
      handle.finished.then((ended) => ended && finish.current?.("in"));
    };

    if (trigger === "mount" || typeof IntersectionObserver === "undefined") {
      play();
      return () => handle?.cancel();
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        play();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      handle?.cancel();
    };
  }, [show, mounted, preset, delay, duration, colorKey, trigger]);

  // The way out. A layout effect, so it starts before the next paint.
  useLayoutEffect(() => {
    const el = ref.current;
    if (show || !el) return;
    // Never seen (still waiting to scroll into view): nothing to play out.
    if (!started) {
      setMounted(false);
      return;
    }
    const handle = animate(el, preset, { direction: "out", duration, colors: colorKey?.split("|") });
    handle.finished.then((ended) => {
      if (!ended) return;
      setMounted(false);
      setStarted(false);
      finish.current?.("out");
    });
    return () => handle.cancel();
  }, [show]);

  if (!mounted) return null;

  return (
    <Tag ref={ref} style={started ? style : { ...style, opacity: 0 }} {...rest}>
      {children}
    </Tag>
  );
}

export { Animate, animate, animatePresets, holdStill, presetFrom, watchAppear, APPEAR_VAR };
export type { AnimatePreset, AnimateProps, AnimateHandle, AnimateOptions };
