<script setup lang="ts">
import { computed, useAttrs } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";

defineOptions({ inheritAttrs: false });
const { class: className } = defineProps<{ class?: string }>();

const attrs = useAttrs();
// Astro hands an island's root component an incidental `slot` prop when it's
// placed inside a named <slot> (e.g. `slot="preview"`); forwarding it onto
// the real <button> disagrees between SSR and hydration and Vue flags it as
// a mismatch. Every other attr (onClick, type, disabled, ...) still needs
// through.
const forwardedAttrs = computed(() => {
  const { slot: _slot, ...rest } = attrs;
  return rest;
});
const framePaths = presetFrames["button-01"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <button
    v-bind="forwardedAttrs"
    data-slot="button-01"
    :class="
      twMerge([
        'relative isolate px-[var(--button-01-padding-x,1.5rem)] py-[var(--button-01-padding-y,0.625rem)] text-[length:var(--button-01-text-size,inherit)] leading-[var(--button-01-line-height,inherit)] font-medium cursor-pointer text-primary [--color-frame-1-stroke:var(--button-01-frame-1-stroke,var(--color-primary))] [--color-frame-1-fill:var(--button-01-frame-1-fill,transparent)] hover:[--color-frame-1-fill:var(--color-primary)] transition-colors',
        'hover:text-primary-foreground',
        'disabled:opacity-40 disabled:pointer-events-none',
        className,
      ])
    "
  >
    <Frame class="-z-10" :paths="framePaths" />
    <slot />
  </button>
</template>
