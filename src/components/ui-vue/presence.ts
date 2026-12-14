import { computed, onBeforeUnmount, onMounted, ref, toValue, watch, type MaybeRefOrGetter } from "vue";
import { useMachine, normalizeProps } from "@zag-js/vue";
import * as presence from "@zag-js/presence";
import { animate, type AnimateHandle, type AnimatePreset } from "@/components/ui-vue/animate";

/**
 * Keeps a node mounted through its exit animation.
 *
 * `open` flips to false immediately, but `present` stays true until the
 * node's CSS `animationend` fires (detected via the returned ref callback),
 * so exit animations (`data-[state=closed]:animate-out` etc.) actually get
 * to play instead of the node disappearing on the same frame.
 *
 * Given an `animation` preset, that preset plays instead: forwards on open,
 * backwards on close, and `present` stays true until it has played out. The
 * component should then drop its own CSS animation classes.
 */
function usePresence(open: MaybeRefOrGetter<boolean>, animation?: MaybeRefOrGetter<AnimatePreset | undefined>) {
  const service = useMachine(
    presence.machine,
    computed(() => ({ present: toValue(open) }))
  );
  const api = computed(() => presence.connect(service, normalizeProps));

  const shown = ref(toValue(open));
  let node: HTMLElement | null = null;
  let handle: AnimateHandle | undefined;

  function sync() {
    handle?.cancel();
    handle = undefined;
    const preset = toValue(animation);
    if (!preset) return;
    const isOpen = toValue(open);
    if (isOpen && !shown.value) {
      // Render it first; this runs again once it is in the page.
      shown.value = true;
      return;
    }
    if (!node || !shown.value) return;

    const current = (handle = animate(node, preset, { direction: isOpen ? "in" : "out" }));
    // false when cancelled, e.g. reopened halfway out: it must stay then.
    if (!isOpen) current.finished.then((ended) => ended && (shown.value = false));
  }

  // "post": after the DOM is updated and before it paints, so the first
  // frame (hidden) is on in time.
  watch([() => toValue(open), shown, () => toValue(animation)], sync, { flush: "post" });
  onMounted(sync);
  onBeforeUnmount(() => handle?.cancel());

  return {
    present: computed(() => (toValue(animation) ? shown.value : api.value.present)),
    // Vue types a template ref as anything it could hold. Here it is always an
    // element, since it only ever goes on a plain tag.
    setNode: (el: unknown) => {
      node = el as HTMLElement | null;
      api.value.setNode(node);
    },
  };
}

export { usePresence };
