<script setup lang="ts">
import { computed, inject } from "vue";
import { Check } from "@lucide/vue";
import { twMerge } from "tailwind-merge";
import { DatePickerApiKey } from "./context";
import { RANGE_PRESETS, presetRange, pickedPreset, showEnd, type DatePickerPreset } from "./presets";

const {
  class: className,
  presets = RANGE_PRESETS,
  title = "Range",
} = defineProps<{ class?: string; presets?: DatePickerPreset[]; title?: string }>();

const injectedApi = inject(DatePickerApiKey);
if (!injectedApi) throw new Error("DatePicker parts must be used within <DatePickerRoot>");
const api = injectedApi;
const picked = computed(() => pickedPreset(api.value, presets));
function triggerProps(preset: DatePickerPreset) {
  const range = presetRange(api.value, preset.value);
  const props = api.value.getPresetTriggerProps({ value: range });
  return {
    ...props,
    // Show the months the range ends in, as the latest days are the ones most looked at.
    onClick: (e: MouseEvent) => {
      (props.onClick as ((e: MouseEvent) => void) | undefined)?.(e);
      showEnd(api.value, range[range.length - 1]);
    },
  };
}
</script>

<template>
  <div :class="twMerge(['flex flex-col gap-1 p-3', className])">
    <div class="px-3 pb-1 text-xs opacity-50">{{ title }}</div>
    <button
      v-for="preset in presets"
      :key="preset.label"
      v-bind="triggerProps(preset)"
      :data-selected="picked === preset ? '' : undefined"
      class="flex items-center justify-between gap-3 h-9 px-3 text-start cursor-pointer hover:bg-primary/10 data-[selected]:bg-primary/20"
    >
      {{ preset.label }}
      <Check v-if="picked === preset" class="size-4" />
    </button>
  </div>
</template>
