<script setup lang="ts">
import { inject, provide } from "vue";
import { twMerge } from "tailwind-merge";
import type * as select from "@zag-js/select";
import { SelectApiKey, SelectItemKey } from "./context";

const rawProps = defineProps({
  class: { type: String, required: false },
  item: { type: null, required: true },
});
const item = rawProps.item as select.CollectionItem;

const injectedApi = inject(SelectApiKey);
if (!injectedApi) throw new Error("Select parts must be used within <SelectRoot>");
const api = injectedApi;

provide(SelectItemKey, item);
</script>

<template>
  <div
    data-slot="select-item"
    v-bind="api.getItemProps({ item })"
    :class="
      twMerge([
        'cursor-pointer flex items-center mx-[calc(var(--select-item-padding-x,0.75rem)*-1)] my-[calc(var(--select-item-padding-y,0.375rem)*-1)] px-[var(--select-item-padding-x,0.75rem)] py-[var(--select-item-padding-y,0.375rem)] border border-transparent text-[length:var(--select-item-text-size,inherit)] leading-[var(--select-item-line-height,inherit)] text-[color:var(--select-item-text-color,inherit)] [--highlight-line:var(--select-item-line-color,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--highlight-fill:var(--select-item-fill-color,color-mix(in_oklab,var(--color-primary)_10%,transparent))] hover:border-(color:--highlight-line) hover:bg-(color:--highlight-fill) data-[highlighted]:border-(color:--highlight-line) data-[highlighted]:bg-(color:--highlight-fill)',
        rawProps.class,
      ])
    "
  >
    <slot />
  </div>
</template>
