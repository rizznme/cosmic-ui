import { computed, onBeforeUnmount, onMounted, ref, toValue, watch, type MaybeRefOrGetter } from "vue";
import { useMachine, normalizeProps } from "@zag-js/vue";
import * as presence from "@zag-js/presence";
import { animate, presetFrom, type AnimateHandle, type AnimatePreset } from "@/components/ui-vue/animate";

/**
 * Keeps a node mounted through its exit animation.
 *
 * `open` flips to false immediately, but `present` stays true until the
 * node's CSS `animationend` fires (detected via the returned ref callback),
 * so exit animations (`data-[state=closed]:animate-out` etc.) actually get
 * to play instead of the node disappearing on the same frame.
 *
 * With a preset from Animate, that plays instead: forwards on open, backwards
 * on close, and `present` stays true until it has played out. The preset is
 * `animation`, or else the one a design sets on `designVar` (a CSS variable
 * such as --menu-content-animation). While one is in use `animated` is true,
 * and the component should drop its own CSS animation.
 */
function usePresence(
  open: MaybeRefOrGetter<boolean>,
  animation?: MaybeRefOrGetter<AnimatePreset | undefined>,
  designVar?: string,
) {
  const service = useMachine(
    presence.machine,
    computed(() => ({ present: toValue(open) }))
  );
  const api = computed(() => presence.connect(service, normalizeProps));

  const shown = ref(toValue(open));
  const designed = ref<AnimatePreset | undefined>();
  const preset = computed(() => toValue(animation) ?? designed.value);
  let node: HTMLElement | null = null;
  let handle: AnimateHandle | undefined;

  // The design's, read again each time it opens or closes: a page can change
  // design while it is open (the editor's canvas does).
  function readDesign() {
    if (!designVar || !node) return;
    const read = presetFrom(node, designVar);
    if (read === designed.value) return;
    designed.value = read;
    shown.value = toValue(open);
  }

  function sync() {
    handle?.cancel();
    handle = undefined;
    if (!preset.value) return;
    const isOpen = toValue(open);
    if (isOpen && !shown.value) {
      // Render it first; this runs again once it is in the page.
      shown.value = true;
      return;
    }
    if (!node || !shown.value) return;

    const current = (handle = animate(node, preset.value, { direction: isOpen ? "in" : "out" }));
    // false when cancelled, e.g. reopened halfway out: it must stay then.
    if (!isOpen) current.finished.then((ended) => ended && (shown.value = false));
  }

  // "post": after the DOM is updated and before it paints, so the first
  // frame (hidden) is on in time.
  watch(() => toValue(open), readDesign, { flush: "post" });
  watch([() => toValue(open), shown, preset], sync, { flush: "post" });
  onMounted(() => {
    readDesign();
    sync();
  });
  onBeforeUnmount(() => handle?.cancel());

  return {
    present: computed(() => (preset.value ? shown.value : api.value.present)),
    animated: computed(() => !!preset.value),
    // Vue types a template ref as anything it could hold. Here it is always an
    // element, since it only ever goes on a plain tag.
    setNode: (el: unknown) => {
      node = el as HTMLElement | null;
      api.value.setNode(node);
    },
  };
}

export { usePresence };
