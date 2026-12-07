<script setup lang="ts">
import { computed, inject } from "vue";
import { Calendar as CalendarIcon, ChevronDown } from "@lucide/vue";
import { twMerge } from "tailwind-merge";
import type * as datePickerMachine from "@zag-js/date-picker";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { DatePickerApiKey } from "@/components/ui-vue/date-picker";
import { RANGE_PRESETS, pickedPreset, type DateRangePreset } from "./presets";

// The name of the range, when it is one of the presets, and its first and last day.
const {
  class: className,
  presets = RANGE_PRESETS,
  placeholder = "Pick dates",
} = defineProps<{ class?: string; presets?: DateRangePreset[]; placeholder?: string }>();

const injectedApi = inject(DatePickerApiKey);
if (!injectedApi) throw new Error("DateRangePicker parts must be used within <DateRangePickerRoot>");
const api = injectedApi;
const framePaths = presetFrames["date-range-picker-trigger"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
);

const picked = computed(() => pickedPreset(api.value, presets));
const day = (value: datePickerMachine.DateValue, year: boolean) =>
  new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" }).format(
    value.toDate("UTC")
  );
const range = computed(() => {
  const [start, end] = api.value.value;
  if (!start) return "";
  return end && end.compare(start) !== 0 ? `${day(start, start.year !== end.year)} - ${day(end, true)}` : day(start, true);
});
</script>

<template>
  <!-- The control is what the panel is placed against. -->
  <div v-bind="api.getControlProps()" class="w-fit">
  <button
    v-bind="api.getTriggerProps()"
    data-slot="date-range-picker-trigger"
    :class="
      twMerge(['relative isolate flex items-center gap-2 px-[var(--date-range-picker-trigger-padding-x,1rem)] py-[var(--date-range-picker-trigger-padding-y,0.625rem)] text-[length:var(--date-range-picker-trigger-text-size,inherit)] leading-[var(--date-range-picker-trigger-line-height,inherit)] w-fit cursor-pointer [--color-frame-1-stroke:var(--date-range-picker-trigger-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--date-range-picker-trigger-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]', className])
    "
  >
    <Frame class="-z-10" :paths="framePaths" />
    <CalendarIcon class="size-4 opacity-70" />
    <span v-if="picked">{{ picked.label }}</span>
    <span :class="picked || !range ? 'opacity-60' : ''">{{ range || placeholder }}</span>
    <ChevronDown class="size-4 opacity-70" />
  </button>
  </div>
</template>
