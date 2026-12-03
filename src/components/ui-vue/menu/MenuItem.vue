<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import { MenuApiKey } from "./context";

const { class: className, value } = defineProps<{ class?: string; value: string }>();

const injectedApi = inject(MenuApiKey);
if (!injectedApi) throw new Error("Menu parts must be used within <MenuRoot>");
const api = injectedApi;
</script>

<template>
  <div
    data-slot="menu-item"
    v-bind="api.getItemProps({ value })"
    :class="
      twMerge([
        'cursor-pointer flex items-center mx-[calc(var(--menu-item-padding-x,0.75rem)*-1)] my-[calc(var(--menu-item-padding-y,0.125rem)*-1)] px-[var(--menu-item-padding-x,0.75rem)] py-[var(--menu-item-padding-y,0.125rem)] border border-transparent text-[length:var(--menu-item-text-size,inherit)] leading-[var(--menu-item-line-height,inherit)] text-[color:var(--menu-item-text-color,inherit)] [--highlight-line:var(--menu-item-line-color,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--highlight-fill:var(--menu-item-fill-color,color-mix(in_oklab,var(--color-primary)_10%,transparent))] hover:border-(color:--highlight-line) hover:bg-(color:--highlight-fill) data-[highlighted]:border-(color:--highlight-line) data-[highlighted]:bg-(color:--highlight-fill)',
        className,
      ])
    "
  >
    <slot />
  </div>
</template>
