<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Button from "@/components/ui-vue/button.vue";
import { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { TabsApiKey } from "./context";

const { class: className, value } = defineProps<{ class?: string; value: string }>();

const injectedApi = inject(TabsApiKey);
if (!injectedApi) throw new Error("Tabs parts must be used within <TabsRoot>");
const api = injectedApi;

const customPaths = [
  presetFrames["tabs-trigger-first"] ?? parsePaths(
    '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
  ),
  presetFrames["tabs-trigger-middle"] ?? parsePaths(
    '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
  ),
  presetFrames["tabs-trigger-last"] ?? parsePaths(
    '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
  ),
];
</script>

<template>
  <Button
    data-slot="tabs-trigger"
    v-bind="api.getTriggerProps({ value })"
    :class="
      twMerge([
        'text-nowrap opacity-80 [&>div>svg]:hidden mr-[calc(var(--tabs-trigger-overlap,1rem)*-1)] first-of-type:ms-[var(--tabs-trigger-inset,1.5rem)]',
        'data-[selected]:[text-shadow:0_1px_2px_var(--tabs-trigger-glow-color,var(--color-primary)),0_3px_2px_var(--tabs-trigger-glow-color,var(--color-primary)),0_4px_8px_var(--tabs-trigger-glow-color,var(--color-primary))]',
        'data-[selected]:opacity-100 data-[selected]:drop-shadow-[0_0px_var(--tabs-trigger-glow-size,20px)_var(--tabs-trigger-glow-color,var(--color-primary))]',
        '[&:first-of-type>div>svg:nth-child(1)]:block',
        '[&:not(:first-of-type):not(:last-of-type)>div>svg:nth-child(2)]:block',
        '[&:last-of-type>div>svg:nth-child(3)]:block',
        className,
      ])
    "
    :custom-paths="customPaths"
  >
    <slot />
  </Button>
</template>
