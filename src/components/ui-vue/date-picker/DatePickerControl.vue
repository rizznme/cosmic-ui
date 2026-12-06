<script setup lang="ts">
import { inject } from "vue";
import { Calendar as CalendarIcon, X } from "@lucide/vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { DatePickerApiKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(DatePickerApiKey);
if (!injectedApi) throw new Error("DatePicker parts must be used within <DatePickerRoot>");
const api = injectedApi;
const framePaths = presetFrames["date-picker-control"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <div
    v-bind="api.getControlProps()"
    data-slot="date-picker-control"
    :class="
      twMerge(['relative isolate flex items-center gap-2 px-[var(--date-picker-control-padding-x,0.75rem)] py-[var(--date-picker-control-padding-y,0.5rem)] text-[length:var(--date-picker-control-text-size,inherit)] leading-[var(--date-picker-control-line-height,inherit)] w-fit [--color-frame-1-stroke:var(--date-picker-control-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--date-picker-control-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]', className])
    "
  >
    <Frame class="-z-10" :paths="framePaths" />
    <input
      v-bind="api.getInputProps({ index: 0 })"
      placeholder="Pick a date"
      class="outline-none bg-transparent w-28"
    />
    <template v-if="api.selectionMode === 'range'">
      <span class="opacity-50">-</span>
      <input
        v-bind="api.getInputProps({ index: 1 })"
        placeholder="Pick a date"
        class="outline-none bg-transparent w-28"
      />
    </template>
    <button v-bind="api.getClearTriggerProps()" class="opacity-70 hover:opacity-100 cursor-pointer">
      <X class="size-3.5" />
    </button>
    <button v-bind="api.getTriggerProps()" class="opacity-70 hover:opacity-100 cursor-pointer">
      <CalendarIcon class="size-4" />
    </button>
  </div>
</template>
