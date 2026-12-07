<script setup lang="ts">
import { DatePickerRoot } from "@/components/ui-vue/date-picker";

// A button that opens two months side by side, with named ranges down the
// left: the period filter of a dashboard. Built on the Date Picker's machine,
// with a look of its own. Other Zag date picker props pass through.
defineOptions({ inheritAttrs: false });
const { months = 2 } = defineProps<{ months?: number }>();
</script>

<template>
  <DatePickerRoot selectionMode="range" :numOfMonths="months" v-bind="$attrs">
    <slot />
  </DatePickerRoot>
</template>
