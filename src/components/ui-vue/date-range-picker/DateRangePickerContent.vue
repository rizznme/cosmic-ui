<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import Portal from "@/components/ui-vue/portal.vue";
import { DatePickerApiKey, DatePickerCalendar } from "@/components/ui-vue/date-picker";
import DateRangePickerPresets from "./DateRangePickerPresets.vue";
import { RANGE_PRESETS, type DateRangePreset } from "./presets";

// The panel: the named ranges, then the months. Fill the slot to lay it out
// your own way.
const {
  class: className,
  presets = RANGE_PRESETS,
  hint = "Or pick a first and last day on the calendar.",
} = defineProps<{ class?: string; presets?: DateRangePreset[] | false; hint?: string | false }>();

const injectedApi = inject(DatePickerApiKey);
if (!injectedApi) throw new Error("DateRangePicker parts must be used within <DateRangePickerRoot>");
const api = injectedApi;
const framePaths = presetFrames["date-range-picker-content"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
);
</script>

<template>
  <Portal>
    <div v-bind="api.getPositionerProps()" :style="{ ...api.getPositionerProps().style, zIndex: 70 }">
      <div
        v-bind="api.getContentProps()"
        data-slot="date-range-picker-content"
        :class="twMerge(['relative isolate outline-none flex flex-col sm:flex-row px-[var(--date-range-picker-content-padding-x,0rem)] py-[var(--date-range-picker-content-padding-y,0rem)] [--color-frame-1-stroke:var(--date-range-picker-content-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--date-range-picker-content-frame-1-fill,var(--color-background))]', className])"
      >
        <Frame class="-z-10" :paths="framePaths" />
        <slot>
          <DateRangePickerPresets
            v-if="presets"
            :presets="presets"
            class="sm:w-48 border-b sm:border-b-0 sm:border-e border-[var(--color-frame-1-stroke)]"
          />
          <div class="flex flex-col">
            <DatePickerCalendar :months="api.numOfMonths" />
            <p v-if="hint" class="px-3 pb-3 text-xs opacity-60">{{ hint }}</p>
          </div>
        </slot>
      </div>
    </div>
  </Portal>
</template>
