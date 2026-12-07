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
    :class="twMerge(['relative flex flex-col gap-[var(--combobox-content-item-gap,0.125rem)] px-[var(--combobox-content-padding-x,0.25rem)] py-[var(--combobox-content-padding-y,0.25rem)]', className])"
  >
    <slot />
  </div>
</template>
