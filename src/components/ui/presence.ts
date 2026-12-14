import { useLayoutEffect, useRef, useState } from "react";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as presence from "@zag-js/presence";
import { animate, presetFrom, type AnimatePreset } from "@/components/ui/animate";

/**
 * Keeps a node mounted through its exit animation.
 *
 * `open` flips to false immediately, but `present` stays true until the
 * node's CSS `animationend` fires (detected via `ref`), so exit animations
 * (`data-[state=closed]:animate-out` etc.) actually get to play instead of
 * the node disappearing on the same frame.
 *
 * With a preset from Animate, that plays instead: forwards on open, backwards
 * on close, and `present` stays true until it has played out. The preset is
 * `animation`, or else the one a design sets on `designVar` (a CSS variable
 * such as --menu-content-animation). While one is in use `animated` is true,
 * and the component should drop its own CSS animation.
 */
function usePresence(open: boolean, animation?: AnimatePreset, designVar?: string) {
  const service = useMachine(presence.machine, { present: open });
  const api = presence.connect(service, normalizeProps);

  const [shown, setShown] = useState(open);
  const [designed, setDesigned] = useState<AnimatePreset | undefined>();
  const node = useRef<HTMLElement | null>(null);
  const preset = animation ?? designed;

  // The design's, read again each time it opens or closes: a page can change
  // design while it is open (the editor's canvas does).
  useLayoutEffect(() => {
    if (!designVar || !node.current) return;
    const read = presetFrom(node.current, designVar);
    if (read === designed) return;
    setDesigned(read);
    setShown(open);
  }, [open, designVar]);

  // A layout effect, so the first frame (hidden) is on before it paints.
  useLayoutEffect(() => {
    if (!preset) return;
    if (open && !shown) {
      // Render it first; this runs again once it is in the page.
      setShown(true);
      return;
    }
    const el = node.current;
    if (!el || !shown) return;

    const handle = animate(el, preset, { direction: open ? "in" : "out" });
    // false when cancelled, e.g. reopened halfway out: it must stay then.
    if (!open) handle.finished.then((ended) => ended && setShown(false));
    return () => handle.cancel();
  }, [open, shown, preset]);

  return {
    present: preset ? shown : api.present,
    animated: !!preset,
    ref: (el: HTMLElement | null) => {
      node.current = el;
      api.setNode(el);
    },
  };
}

export { usePresence };
