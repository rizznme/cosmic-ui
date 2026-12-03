<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { Check } from "@lucide/vue";
import { CheckboxApiKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(CheckboxApiKey);
if (!injectedApi) throw new Error("Checkbox parts must be used within <CheckboxRoot>");
const api = injectedApi;

const framePaths = presetFrames["checkbox"] ?? parsePaths(
  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","50% - 28.125%","0"],["L","50% + 28.125%","0"],["L","100% + 0","50% - 28.125%"],["L","100% + 0","50% + 28.125%"],["L","50% + 28.125%","100% - 0"],["L","50% - 28.125%","100% + 0"],["L","0","50% + 28.125%"],["L","0","50% - 28.125%"],["L","50% - 28.125%","0"]]}]'
);
</script>

<template>
  <div
    data-slot="checkbox"
    v-bind="api.getControlProps()"
    :class="
      twMerge([
        'group relative size-[var(--checkbox-size,1.25rem)] flex items-center justify-center data-[state=checked]:drop-shadow-[0_0px_var(--checkbox-glow-size,20px)_var(--checkbox-glow-color,var(--color-primary))]',
        '[--color-frame-1-stroke:var(--checkbox-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_80%,transparent))]',
        '[--color-frame-1-fill:var(--checkbox-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]',
        className,
      ])
    "
  >
    <Frame :paths="framePaths" />
    <Check
      class="group-data-[state=checked]:opacity-100 opacity-0 size-[var(--checkbox-check-size,1.5rem)] mt-[min(0px,var(--checkbox-size,1.25rem)-var(--checkbox-check-size,1.5rem))] mr-[min(0px,(var(--checkbox-size,1.25rem)-var(--checkbox-check-size,1.5rem))*2)] stroke-[color:var(--checkbox-check-color,color-mix(in_oklab,var(--color-primary)_80%,transparent))] drop-shadow-[0_0px_2px_var(--color-primary)] transition-all duration-100"
    />
  </div>
</template>
