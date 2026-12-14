import { useLayoutEffect, useRef, useState } from "react";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as presence from "@zag-js/presence";
import { animate, type AnimatePreset } from "@/components/ui/animate";

/**
 * Keeps a node mounted through its exit animation.
 *
 * `open` flips to false immediately, but `present` stays true until the
 * node's CSS `animationend` fires (detected via `ref`), so exit animations
 * (`data-[state=closed]:animate-out` etc.) actually get to play instead of
 * the node disappearing on the same frame.
 *
 * Given an `animation` preset, that preset plays instead: forwards on open,
 * backwards on close, and `present` stays true until it has played out. The
 * component should then drop its own CSS animation classes.
 */
function usePresence(open: boolean, animation?: AnimatePreset) {
  const service = useMachine(presence.machine, { present: open });
  const api = presence.connect(service, normalizeProps);

  const [shown, setShown] = useState(open);
  const node = useRef<HTMLElement | null>(null);

  // A layout effect, so the first frame (hidden) is on before it paints.
  useLayoutEffect(() => {
    if (!animation) return;
    if (open && !shown) {
      // Render it first; this runs again once it is in the page.
      setShown(true);
      return;
    }
    const el = node.current;
    if (!el || !shown) return;

    const handle = animate(el, animation, { direction: open ? "in" : "out" });
    // false when cancelled, e.g. reopened halfway out: it must stay then.
    if (!open) handle.finished.then((ended) => ended && setShown(false));
    return () => handle.cancel();
  }, [open, shown, animation]);

  return {
    present: animation ? shown : api.present,
    ref: (el: HTMLElement | null) => {
      node.current = el;
      api.setNode(el);
    },
  };
}

export { usePresence };
