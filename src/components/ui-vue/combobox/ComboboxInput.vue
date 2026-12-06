<script setup lang="ts">
import { inject } from "vue";
import { Search } from "@lucide/vue";
import { ComboboxApiKey } from "./context";

const injectedApi = inject(ComboboxApiKey);
if (!injectedApi) throw new Error("Combobox parts must be used within <ComboboxRoot>");
const api = injectedApi;
</script>

<template>
  <div data-slot="combobox-input" class="relative border-b border-[color:var(--combobox-input-line-color,color-mix(in_oklab,var(--color-primary)_30%,transparent))]">
    <div class="absolute size-3.5 inset-y-0 my-auto ml-[var(--combobox-input-icon-offset,0.75rem)]">
      <Search class="size-full mt-0.5 opacity-70" />
    </div>
    <input
      v-bind="api.getInputProps()"
      class="outline-none px-[var(--combobox-input-padding-x,2.25rem_0.75rem)] py-[var(--combobox-input-padding-y,0.5rem)] mt-2 w-full text-[length:var(--combobox-input-text-size,inherit)] leading-[var(--combobox-input-line-height,inherit)] text-[color:var(--combobox-input-text-color,inherit)]"
      placeholder="Search..."
    />
  </div>
</template>
