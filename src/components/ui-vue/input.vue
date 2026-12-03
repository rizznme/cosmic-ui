<script setup lang="ts">
import { computed, useAttrs } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";

defineOptions({ inheritAttrs: false });

const attrs = useAttrs();
// Astro hands an island's root component an incidental `slot` prop when it's
// placed inside a named <slot> (e.g. `slot="preview"`); forwarding it onto
// the real <input> disagrees between SSR and hydration and Vue flags it as a
// mismatch. Every other attr (onClick, id, aria-*, ...) still needs through.
const forwardedAttrs = computed(() => {
  const { slot: _slot, ...rest } = attrs;
  return rest;
});

const framePaths = presetFrames["input"] ?? parsePaths(
  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","17","0"],["L","100% - 7","0"],["L","100% + 0","0% + 9.5"],["L","100% - 18","100% - 1"],["L","4","100% - 1"],["L","0","100% - 10"],["L","17","0"]]}]'
);
</script>

<template>
  <div
      data-slot="input"
    :class="
      twMerge([
        'relative -mb-[3px]',
        '[--color-frame-1-stroke:var(--input-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_70%,transparent))]',
        '[--color-frame-1-fill:var(--input-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]',
      ])
    "
  >
    <div class="absolute inset-0 [&>svg]:drop-shadow-[0_0px_var(--input-glow-size,20px)_var(--input-glow-color,var(--color-primary))]">
      <Frame :paths="framePaths" />
    </div>
    <input
      v-bind="forwardedAttrs"
      class="w-full outline-none px-[var(--input-padding-x,2rem)] py-[var(--input-padding-y,0.5rem_0.6875rem)] text-[length:var(--input-text-size,inherit)] leading-[var(--input-line-height,inherit)] text-[color:var(--input-text-color,inherit)] relative placeholder:text-foreground/70"
    />
  </div>
</template>
