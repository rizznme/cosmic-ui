<script setup lang="ts">
import DateRangePickerRoot from "./DateRangePickerRoot.vue";
import DateRangePickerTrigger from "./DateRangePickerTrigger.vue";
import DateRangePickerContent from "./DateRangePickerContent.vue";
import { RANGE_PRESETS, type DateRangePreset } from "./presets";

/** The whole picker in one: a button, and the panel it opens. */
defineOptions({ inheritAttrs: false });
const {
  class: className,
  presets = RANGE_PRESETS,
  placeholder,
  hint,
  months = 2,
} = defineProps<{ class?: string; presets?: DateRangePreset[] | false; placeholder?: string; hint?: string | false; months?: number }>();
</script>

<template>
  <DateRangePickerRoot :months="months" v-bind="$attrs">
    <DateRangePickerTrigger :presets="presets || []" :placeholder="placeholder" :class="className" />
    <DateRangePickerContent :presets="presets" :hint="hint" />
  </DateRangePickerRoot>
</template>
