<script setup lang="ts">
import { computed, inject, onBeforeUnmount, ref, watch } from "vue";
import { animate, holdStill, presetFrom, type AnimateHandle, type AnimatePreset } from "@/components/ui-vue/animate";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { ToastApiKey } from "./context";

const { class: className, animation } = defineProps<{
  class?: string;
  /**
   * A preset from Animate to appear and disappear with, in place of the slide.
   * The way out lasts the toaster's removeDelay (200ms unless you set one).
   */
  animation?: AnimatePreset;
}>();

const injectedApi = inject(ToastApiKey);
if (!injectedApi) throw new Error("Toast parts must be used within <ToastRoot>'s <Toaster>");
const api = injectedApi;

const root = ref<HTMLElement | null>(null);
const box = ref<HTMLElement | null>(null);
const removeDelay = computed(() =>
  parseFloat(String((api.value.getRootProps().style as Record<string, string>)?.["--remove-delay"] ?? "200")),
);

let stop = () => {};
watch(
  [() => api.value.visible, () => animation, root, box],
  ([visible, own, outer, inner]) => {
    stop();
    if (!outer || !inner) return;
    // Its own, or else the one its design sets.
    const preset = own ?? presetFrom(inner, "--toast-animation");
    if (!preset) return;
    // Held still while it plays: the preset is the whole entrance and exit.
    const release = holdStill(outer, !visible);
    const handle: AnimateHandle = animate(
      inner,
      preset,
      visible ? {} : { direction: "out", duration: removeDelay.value },
    );
    // In: let go once it is in, so the stack can move it again.
    if (visible) handle.finished.then(release);
    stop = () => {
      handle.cancel();
      release();
    };
  },
  { flush: "post", immediate: true },
);
onBeforeUnmount(() => stop());

const framePaths = presetFrames["toast"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
);
</script>

<template>
  <div
    v-bind="api.getRootProps()"
    ref="root"
    class="[translate:var(--x)_var(--y)] [scale:var(--scale)] [z-index:var(--z-index)] [height:var(--height)] [opacity:var(--opacity)] [will-change:translate,scale] [transition:translate_400ms,_scale_400ms,_opacity_400ms] [transition-timing-function:cubic-bezier(0.21,_1.02,_0.73,_1)] data-[state=closed]:[transition:translate_400ms,_scale_400ms,_opacity_200ms] data-[state=closed]:[transition-timing-function:cubic-bezier(0.06,_0.71,_0.55,_1)]"
  >
    <div v-bind="api.getGhostBeforeProps()" />
    <div data-slot="toast"
      ref="box"
      :class="
        twMerge([
          'relative me-1 px-[var(--toast-padding-x,1rem)] py-[var(--toast-padding-y,1rem)] font-[family-name:var(--font-cosmic,var(--font-orbitron))]',
          '[--color-frame-1-stroke:var(--toast-frame-1-stroke,var(--color-primary))]',
          '[--color-frame-1-fill:var(--toast-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]',
          '[--color-frame-2-stroke:var(--toast-frame-2-stroke,var(--color-primary))]',
          '[--color-frame-2-fill:var(--toast-frame-2-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]',
          '[--color-frame-3-stroke:var(--toast-frame-3-stroke,var(--color-accent))]',
          '[--color-frame-3-fill:var(--toast-frame-3-fill,color-mix(in_oklab,var(--color-accent)_35%,transparent))]',
          className,
        ])
      "
    >
      <Frame enable-backdrop-blur enable-view-box :paths="framePaths" />
      <slot />
    </div>
    <div v-bind="api.getGhostAfterProps()" />
  </div>
</template>
