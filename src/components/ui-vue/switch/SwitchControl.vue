<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { SwitchApiKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(SwitchApiKey);
if (!injectedApi) throw new Error("Switch parts must be used within <SwitchRoot>");
const api = injectedApi;

const trackPaths = presetFrames["switch"] ?? parsePaths(
  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","11","0"],["L","100% + 0","0"],["L","100% + 0","100% + 0"],["L","0","100% + 0"],["L","0","0% + 12"],["L","11","0"]]}]'
);
const thumbPaths = presetFrames["switch-thumb"] ?? parsePaths(
  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","7","0"],["L","100% + 0","0"],["L","100% + 0","100% + 0"],["L","0","100% + 0"],["L","0","0% + 7"],["L","7","0"]]}]'
);
</script>

<template>
  <div
    data-slot="switch"
    v-bind="api.getControlProps()"
    :class="
      twMerge([
        'group relative w-[var(--switch-width,3.5rem)] h-[var(--switch-height,1.5rem)] flex items-center p-[var(--switch-padding,0.25rem)] cursor-pointer',
        '[--color-frame-1-stroke:var(--switch-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_70%,transparent))]',
        '[--color-frame-1-fill:var(--switch-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]',
        'data-[state=checked]:[--color-frame-1-stroke:var(--switch-frame-1-stroke,var(--color-primary))]',
        'data-[state=checked]:[--color-frame-1-fill:var(--switch-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]',
        className,
      ])
    "
  >
    <div class="absolute inset-0 z-[-1]">
      <Frame :paths="trackPaths" />
    </div>
    <div
      data-slot="switch-thumb"
    v-bind="api.getThumbProps()"
      class="relative w-1/2 h-[var(--switch-thumb-height,0.875rem)] z-[-1] -mb-px transition-all ms-0.5 [--color-frame-1-stroke:var(--switch-thumb-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_80%,transparent))] [--color-frame-1-fill:var(--switch-thumb-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))] group-data-[state=checked]:[--color-frame-1-stroke:var(--switch-thumb-frame-1-stroke,var(--color-primary))] group-data-[state=checked]:[--color-frame-1-fill:var(--switch-thumb-frame-1-fill,color-mix(in_oklab,var(--color-primary)_30%,transparent))] group-data-[state=checked]:ms-[47%] group-data-[state=checked]:drop-shadow-[0_0px_var(--switch-thumb-glow-size,20px)_var(--switch-thumb-glow-color,var(--color-primary))]"
    >
      <Frame :paths="thumbPaths" />
    </div>
  </div>
</template>
