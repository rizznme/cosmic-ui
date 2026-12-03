<script setup lang="ts">
import { inject, useId } from "vue";
import { twMerge } from "tailwind-merge";
import { ComboboxApiKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(ComboboxApiKey);
if (!injectedApi) throw new Error("Combobox parts must be used within <ComboboxRoot>");
const api = injectedApi;

const groupId = useId();
</script>

<template>
  <div
    data-slot="combobox-list"
      v-bind="api.getItemGroupProps({ id: groupId })"
    :class="twMerge(['relative flex flex-col gap-[var(--combobox-content-item-gap,0.625rem)] px-[var(--combobox-content-padding-x,1.5rem)] py-[var(--combobox-content-padding-y,1rem_1.75rem)]', className])"
  >
    <slot />
  </div>
</template>
