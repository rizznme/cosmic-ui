<script setup lang="ts">
import { useAttrs, computed } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";

defineOptions({ inheritAttrs: false });
const rawAttrs = useAttrs() as { class?: string; slot?: string };
const attrsWithoutClass = computed(() => {
  const { class: _class, slot: _slot, ...rest } = rawAttrs;
  return rest;
});

const framePaths = presetFrames["card"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","20","1"],["L","100% - 1","1"],["L","100% - 1","100% - 20"],["L","100% - 20","100% - 1"],["L","1","100% - 1"],["L","1","20"],["L","20","1"]]},{"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","28","1"],["L","76","1"],["L","72","5"],["L","32","5"],["L","28","1"]]}]'
);
</script>

<template>
  <div
    data-slot="card"
    v-bind="attrsWithoutClass"
    :class="
      twMerge([
        'relative w-full px-[var(--card-padding-x,1.75rem)] py-[var(--card-padding-y,1.5rem)] [&>svg]:drop-shadow-[0_0_var(--card-glow-size,20px)_var(--card-glow-color,color-mix(in_oklab,var(--color-primary)_25%,transparent))]',
        '[--color-frame-1-stroke:var(--card-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_60%,transparent))]',
        '[--color-frame-1-fill:var(--card-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]',
        '[--color-frame-2-stroke:var(--card-frame-2-stroke,var(--color-primary))]',
        '[--color-frame-2-fill:var(--card-frame-2-fill,color-mix(in_oklab,var(--color-primary)_50%,transparent))]',
        rawAttrs.class,
      ])
    "
  >
    <Frame :paths="framePaths" />
    <!-- Above the frame, so what is in it can be clicked and selected. -->
    <div class="relative"><slot /></div>
  </div>
</template>
