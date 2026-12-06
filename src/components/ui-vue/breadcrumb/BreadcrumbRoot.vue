<script setup lang="ts">
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
// Astro forwards a `slot="preview"` used to route this island into a named
// slot as a genuine prop on whatever Vue renders at the top of that island.
// Without opting out of attribute inheritance, Vue falls that unrecognized
// prop through onto this root DOM node - and SSR and the client hydration
// script disagree on whether to do that, so it becomes a hydration mismatch
// on every page that mounts this component directly (as every demo does).
defineOptions({ inheritAttrs: false });
const { class: className } = defineProps<{ class?: string }>();
const framePaths = presetFrames["breadcrumb"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <nav
    aria-label="breadcrumb"
    data-slot="breadcrumb"
    :class="twMerge(['relative isolate inline-block px-[var(--breadcrumb-padding-x,1rem)] py-[var(--breadcrumb-padding-y,0.625rem)] text-[length:var(--breadcrumb-text-size,inherit)] leading-[var(--breadcrumb-line-height,inherit)] [--color-frame-1-stroke:var(--breadcrumb-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--breadcrumb-frame-1-fill,color-mix(in_oklab,var(--color-primary)_5%,transparent))]', className])"
  >
    <Frame class="-z-10" :paths="framePaths" />
    <slot />
  </nav>
</template>
