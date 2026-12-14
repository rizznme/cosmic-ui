<script setup lang="ts">
import { ref, provide, useAttrs, computed } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { usePresence } from "@/components/ui-vue/presence";
import type { AnimatePreset } from "@/components/ui-vue/animate";
import { AlertPresentKey } from "./context";

defineOptions({ inheritAttrs: false });
const { animation } = defineProps<{
  /** A preset from Animate to appear with, and to disappear with when closed. */
  animation?: AnimatePreset;
}>();
const rawAttrs = useAttrs() as { class?: string; slot?: string };
// `class` is applied separately below (merged with the variant classes), and
// `slot` is Astro's incidental prop from being placed in a named <slot> (e.g.
// `slot="preview"`) - forwarding either through v-bind here would either
// double up the class or trip a dev-only SSR/hydration mismatch warning.
const attrsWithoutClass = computed(() => {
  const { class: _class, slot: _slot, ...rest } = rawAttrs;
  return rest;
});

const present = ref(true);
provide(AlertPresentKey, present);

const presence = usePresence(() => present.value, () => animation, "--alert-animation");

const framePaths = presetFrames["alert"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
);
</script>

<template>
  <div
      data-slot="alert"
    v-bind="attrsWithoutClass"
    :ref="presence.setNode"
    :hidden="!presence.present.value"
    :data-state="present ? 'open' : 'closed'"
    :class="
      twMerge([
        'relative px-[var(--alert-padding-x,1rem)] py-[var(--alert-padding-y,1rem)] w-full [&>svg]:drop-shadow-[0_0px_var(--alert-glow-size,20px)_var(--alert-glow-color,var(--color-primary))]',
        !presence.animated.value && 'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-200',
        '[--color-frame-1-stroke:var(--alert-frame-1-stroke,var(--color-primary))]',
        '[--color-frame-1-fill:var(--alert-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]',
        '[--color-frame-2-stroke:var(--alert-frame-2-stroke,var(--color-primary))]',
        '[--color-frame-2-fill:var(--alert-frame-2-fill,transparent)]',
        '[--color-frame-3-stroke:var(--alert-frame-3-stroke,var(--color-accent))]',
        '[--color-frame-3-fill:var(--alert-frame-3-fill,color-mix(in_oklab,var(--color-accent)_50%,transparent))]',
        rawAttrs.class,
      ])
    "
  >
    <Frame :paths="framePaths" />
    <slot />
  </div>
</template>
