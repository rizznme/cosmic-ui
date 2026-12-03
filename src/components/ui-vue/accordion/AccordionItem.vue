<script setup lang="ts">
import { inject, provide } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { AccordionApiKey, AccordionItemValueKey } from "./context";

const { class: className, value } = defineProps<{ class?: string; value: string }>();

const injectedApi = inject(AccordionApiKey);
if (!injectedApi) throw new Error("Accordion parts must be used within <AccordionRoot>");
const api = injectedApi;

provide(AccordionItemValueKey, value);

const framePaths = presetFrames["accordion-item"] ?? parsePaths(
  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","15","0"],["L","100% - 0","0"],["L","100% - 0","100% - 7"],["L","0% + 0","100% - 7"],["L","0% + 0","0% + 15"],["L","15","0"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","7","100% - 7"],["L","100% - 8","100% - 7"],["L","100% - 14","100% + 0"],["L","12","100% + 0"],["L","7","100% - 7"]]}]'
);
</script>

<template>
  <div
    data-slot="accordion-item"
    v-bind="api.getItemProps({ value })"
    :class="
      twMerge([
        'relative px-[var(--accordion-item-padding-x,1.5rem)] py-[var(--accordion-item-padding-y,0.75rem_1.25rem)] data-[state=open]:drop-shadow-[0_0px_var(--accordion-item-glow-size,20px)_var(--accordion-item-glow-color,var(--color-primary))]',
        '[--color-frame-1-stroke:var(--accordion-item-frame-1-stroke,var(--color-primary))]',
        '[--color-frame-1-fill:var(--accordion-item-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]',
        '[--color-frame-2-stroke:var(--accordion-item-frame-2-stroke,var(--color-primary))]',
        '[--color-frame-2-fill:var(--accordion-item-frame-2-fill,transparent)]',
        className,
      ])
    "
  >
    <Frame :paths="framePaths" />
    <div class="relative">
      <slot />
    </div>
  </div>
</template>
