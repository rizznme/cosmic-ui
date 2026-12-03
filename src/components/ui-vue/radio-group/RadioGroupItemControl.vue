<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { RadioGroupApiKey, RadioGroupItemValueKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(RadioGroupApiKey);
if (!injectedApi) throw new Error("RadioGroup parts must be used within <RadioGroupRoot>");
const api = injectedApi;

const value = inject(RadioGroupItemValueKey);
if (value === undefined) throw new Error("RadioGroupItemControl must be used within <RadioGroupItem>");

const outerPaths = presetFrames["radio"] ?? parsePaths(
  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","50% - 28.125%","0"],["L","50% + 28.125%","0"],["L","100% + 0","50% - 28.125%"],["L","100% + 0","50% + 28.125%"],["L","50% + 28.125%","100% - 0"],["L","50% - 28.125%","100% + 0"],["L","0","50% + 28.125%"],["L","0","50% - 28.125%"],["L","50% - 28.125%","0"]]}]'
);
const innerPaths = presetFrames["radio-dot"] ?? parsePaths(
  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","50% - 28.125%","0"],["L","50% + 28.125%","0"],["L","100% + 0","50% - 28.125%"],["L","100% + 0","50% + 28.125%"],["L","50% + 28.125%","100% - 0"],["L","50% - 28.125%","100% + 0"],["L","0","50% + 28.125%"],["L","0","50% - 28.125%"],["L","50% - 28.125%","0"]]}]'
);
</script>

<template>
  <div
    data-slot="radio"
    v-bind="api.getItemControlProps({ value })"
    :class="
      twMerge([
        'group relative size-[var(--radio-size,1.25rem)] flex items-center justify-center data-[state=checked]:drop-shadow-[0_0px_var(--radio-glow-size,20px)_var(--radio-glow-color,var(--color-primary))]',
        '[--color-frame-1-stroke:var(--radio-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_70%,transparent))]',
        '[--color-frame-1-fill:var(--radio-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]',
        className,
      ])
    "
  >
    <Frame :paths="outerPaths" />
    <div data-slot="radio-dot"
      class="group-data-[state=checked]:opacity-100 opacity-0 relative size-[var(--radio-dot-size,0.75rem)] transition-all duration-100 [--color-frame-1-stroke:var(--radio-dot-frame-1-stroke,var(--color-primary))] [--color-frame-1-fill:var(--radio-dot-frame-1-fill,color-mix(in_oklab,var(--color-primary)_30%,transparent))]"
    >
      <Frame :paths="innerPaths" />
    </div>
  </div>
</template>
