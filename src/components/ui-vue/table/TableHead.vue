<script setup lang="ts">
import { twMerge } from "tailwind-merge";

const { class: className } = defineProps<{ class?: string }>();
</script>

<template>
  <th :class="twMerge(['h-[var(--table-head-height,2.5rem)] px-[var(--table-cell-padding-x,1rem)] text-left align-middle font-medium text-foreground/70', className])">
    <slot />
  </th>
</template>
