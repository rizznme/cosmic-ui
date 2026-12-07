<script setup lang="ts">
import { computed, inject, watch } from "vue";
import { ChevronLeft, ChevronRight } from "@lucide/vue";
import { twMerge } from "tailwind-merge";
import { DatePickerApiKey } from "./context";
import { showEnd } from "./presets";

// The day grid, with a prev/next month header. This is the one part shared
// across Calendar (rendered inline, no popover), Datepicker (single selection,
// inside a popover), and Daterangepicker (range selection, inside a popover).
// `months` lays that many out side by side, for picking a range across them;
// give DatePickerRoot the same number as numOfMonths so the arrows move by it.
//
// Scoped to the day view only: Zag's machine also supports drilling into
// month/year picker views (view/minView/maxView, getMonthsGrid, etc.), left
// out here to keep this placeholder implementation a manageable size.
const { class: className, months = 1 } = defineProps<{ class?: string; months?: number }>();

const injectedApi = inject(DatePickerApiKey);
if (!injectedApi) throw new Error("DatePicker parts must be used within <DatePickerRoot>");
const api = injectedApi;

const shown = computed(() =>
  Array.from({ length: months }, (_, i) => {
    if (i === 0) {
      return {
        weeks: api.value.weeks,
        visibleRange: api.value.visibleRange,
        title: months > 1 ? api.value.visibleRangeText.start : api.value.visibleRangeText.formatted,
      };
    }
    const offset = api.value.getOffset({ months: i });
    return { weeks: offset.weeks, visibleRange: offset.visibleRange, title: offset.visibleRangeText.start };
  })
);
// Opened on a range, show the months it ends in: the latest days are the
// ones most looked at. Zag would show the months it starts in. Only when it
// opens, so the arrows still move freely after.
watch(
  () => api.value.open,
  (open) => {
    const value = api.value.value;
    if (open && value.length > 1) showEnd(api.value, value[value.length - 1]);
  }
);
const arrow = "p-1 hover:bg-primary/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer";
</script>

<template>
  <div :class="twMerge(['p-3 flex gap-6', className])">
    <div v-for="(month, m) in shown" :key="m">
      <div class="flex items-center justify-between gap-2 mb-3">
        <button v-if="m === 0" v-bind="api.getPrevTriggerProps()" :class="arrow">
          <ChevronLeft class="size-4" />
        </button>
        <span v-else class="size-6" />
        <span class="font-medium">{{ month.title }}</span>
        <button v-if="m === shown.length - 1" v-bind="api.getNextTriggerProps()" :class="arrow">
          <ChevronRight class="size-4" />
        </button>
        <span v-else class="size-6" />
      </div>
      <table v-bind="api.getTableProps({ view: 'day', id: m ? `month-${m}` : undefined })" class="border-collapse">
        <thead v-bind="api.getTableHeadProps()">
          <tr v-bind="api.getTableRowProps()">
            <th v-for="(day, i) in api.weekDays" :key="i" scope="col" class="text-xs opacity-50 font-normal pb-2 size-8">
              {{ day.narrow }}
            </th>
          </tr>
        </thead>
        <tbody v-bind="api.getTableBodyProps()">
          <tr v-for="(week, i) in month.weeks" :key="i" v-bind="api.getTableRowProps()">
            <template v-for="(value, j) in week" :key="j">
            <!-- Side by side, a day belongs to its own month only. -->
            <td v-if="months > 1 && value.month !== month.visibleRange.start.month" class="p-0.5" />
            <td
              v-else
              v-bind="api.getDayTableCellProps({ value, visibleRange: month.visibleRange })"
              class="text-center p-0.5"
            >
              <div
                v-bind="api.getDayTableCellTriggerProps({ value, visibleRange: month.visibleRange })"
                class="size-8 flex items-center justify-center cursor-pointer border border-transparent hover:border-primary/30 data-[selected]:bg-primary/20 data-[selected]:border-primary data-[today]:border-primary/50 data-[in-range]:bg-primary/10 data-[outside-range]:opacity-30 data-[unavailable]:opacity-20 data-[unavailable]:pointer-events-none data-[disabled]:opacity-20 data-[disabled]:pointer-events-none"
              >
                {{ value.day }}
              </div>
            </td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
