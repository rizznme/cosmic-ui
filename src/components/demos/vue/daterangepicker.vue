<script setup lang="ts">
import {
  DatePickerRoot,
  DatePickerTrigger,
  DatePickerContent,
  DatePickerCalendar,
  DatePickerPresets,
} from "@/components/ui-vue/date-picker";
</script>

<template>
  <DatePickerRoot selectionMode="range" :numOfMonths="2">
    <DatePickerTrigger />
    <DatePickerContent class="flex flex-col sm:flex-row p-0">
      <DatePickerPresets class="sm:w-48 border-b sm:border-b-0 sm:border-e border-primary/20" />
      <div class="flex flex-col">
        <DatePickerCalendar :months="2" />
        <p class="px-3 pb-3 text-xs opacity-60">Or pick a first and last day on the calendar.</p>
      </div>
    </DatePickerContent>
  </DatePickerRoot>
</template>
