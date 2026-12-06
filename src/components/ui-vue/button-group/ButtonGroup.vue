<script setup lang="ts">
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";

// See BreadcrumbRoot.vue: without this, Astro's `slot="preview"` prop (used
// to route this island into a named slot) falls through onto this root DOM
// node inconsistently between SSR and hydration, and Vue flags it as a
// mismatch on every demo page.
defineOptions({ inheritAttrs: false });
const { class: className } = defineProps<{ class?: string }>();
const framePaths = presetFrames["button-group"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <div
    role="group"
    data-slot="button-group"
    :class="twMerge(['relative isolate inline-flex text-[length:var(--button-group-text-size,inherit)] leading-[var(--button-group-line-height,inherit)] divide-x divide-primary/30 [--color-frame-1-stroke:var(--button-group-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--button-group-frame-1-fill,transparent)]', className])"
  >
    <Frame class="-z-10" :paths="framePaths" />
    <slot />
  </div>
</template>
