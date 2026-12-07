<script setup lang="ts">
import { inject } from "vue";
import { Minus, Plus } from "@lucide/vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { NumberInputApiKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(NumberInputApiKey);
if (!injectedApi)
  throw new Error("NumberInput parts must be used within <NumberInputRoot>");
const api = injectedApi;
const framePaths = presetFrames["number-input-control"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <div
    v-bind="api.getControlProps()"
    data-slot="number-input-control"
    :class="
      twMerge(['relative isolate flex items-center w-fit text-[length:var(--number-input-control-text-size,inherit)] leading-[var(--number-input-control-line-height,inherit)] [--color-frame-1-stroke:var(--number-input-control-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--number-input-control-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]', className])
    "
  >
    <Frame class="-z-10" :paths="framePaths" />
    <button
      v-bind="api.getDecrementTriggerProps()"
      class="px-3 py-2.5 hover:bg-primary/10 disabled:opacity-30 disabled:pointer-events-none"
    >
      <Minus class="size-3.5" />
    </button>
    <input v-bind="api.getInputProps()" class="w-16 text-center outline-none bg-transparent py-2.5" />
    <button
      v-bind="api.getIncrementTriggerProps()"
      class="px-3 py-2.5 hover:bg-primary/10 disabled:opacity-30 disabled:pointer-events-none"
    >
      <Plus class="size-3.5" />
    </button>
  </div>
</template>
