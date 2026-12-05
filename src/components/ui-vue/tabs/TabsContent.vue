<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { TabsApiKey } from "./context";

const { class: className, value } = defineProps<{ class?: string; value: string }>();

const injectedApi = inject(TabsApiKey);
if (!injectedApi) throw new Error("Tabs parts must be used within <TabsRoot>");
const api = injectedApi;

const framePaths = presetFrames["tabs-content"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <div
    data-slot="tabs-content"
    v-bind="api.getContentProps({ value })"
    :class="
      twMerge([
        'relative px-[var(--tabs-content-padding-x,2.5rem)] py-[var(--tabs-content-padding-y,1.25rem_2.5rem)] min-h-[var(--tabs-content-min-height,12.5rem)] w-full data-[selected]:animate-in data-[selected]:fade-in-0 data-[selected]:zoom-in-80 data-[selected]:duration-500',
        '[--color-frame-1-stroke:var(--tabs-content-frame-1-stroke,var(--color-primary))]',
        '[--color-frame-1-fill:var(--tabs-content-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]',
        '[--color-frame-2-stroke:var(--tabs-content-frame-2-stroke,var(--color-primary))]',
        '[--color-frame-2-fill:var(--tabs-content-frame-2-fill,transparent)]',
        className,
      ])
    "
  >
    <Frame :paths="framePaths" />
    <div class="relative">
      <p><slot /></p>
    </div>
  </div>
</template>
