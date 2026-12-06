<script setup lang="ts">
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";

// See BreadcrumbRoot.vue: without this, Astro's slot="preview" prop (used
// to route this island into a named slot) falls through onto this root DOM
// node inconsistently between SSR and hydration, and Vue flags it as a
// mismatch on every demo page.
defineOptions({ inheritAttrs: false });
const { class: className } = defineProps<{ class?: string }>();
const framePaths = presetFrames["table"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <div data-slot="table" class="relative isolate w-full overflow-x-auto px-[var(--table-padding-x,0.5rem)] py-[var(--table-padding-y,0px)] text-[length:var(--table-text-size,inherit)] leading-[var(--table-line-height,inherit)] [--color-frame-1-stroke:var(--table-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--table-frame-1-fill,color-mix(in_oklab,var(--color-primary)_4%,transparent))]">
    <Frame class="-z-10" :paths="framePaths" />
    <table :class="twMerge(['w-full border-collapse', className])">
      <slot />
    </table>
  </div>
</template>
