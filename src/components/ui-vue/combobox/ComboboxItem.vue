<script setup lang="ts">
import { inject, provide } from "vue";
import { twMerge } from "tailwind-merge";
import type * as combobox from "@zag-js/combobox";
import { ComboboxApiKey, ComboboxItemKey } from "./context";

const rawProps = defineProps({
  class: { type: String, required: false },
  item: { type: null, required: true },
});
const item = rawProps.item as combobox.CollectionItem;

const injectedApi = inject(ComboboxApiKey);
if (!injectedApi) throw new Error("Combobox parts must be used within <ComboboxRoot>");
const api = injectedApi;

provide(ComboboxItemKey, item);
</script>

<template>
  <div
    data-slot="combobox-item"
    v-bind="api.getItemProps({ item })"
    :class="
      twMerge([
        'cursor-pointer flex items-center mx-[calc(var(--combobox-item-padding-x,0.75rem)*-1)] my-[calc(var(--combobox-item-padding-y,0.125rem)*-1)] px-[var(--combobox-item-padding-x,0.75rem)] py-[var(--combobox-item-padding-y,0.125rem)] border border-transparent text-[length:var(--combobox-item-text-size,inherit)] leading-[var(--combobox-item-line-height,inherit)] text-[color:var(--combobox-item-text-color,inherit)] [--highlight-line:var(--combobox-item-line-color,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--highlight-fill:var(--combobox-item-fill-color,color-mix(in_oklab,var(--color-primary)_10%,transparent))] hover:border-(color:--highlight-line) hover:bg-(color:--highlight-fill) data-[highlighted]:border-(color:--highlight-line) data-[highlighted]:bg-(color:--highlight-fill)',
        rawProps.class,
      ])
    "
  >
    <slot />
  </div>
</template>
