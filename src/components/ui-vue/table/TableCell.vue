<script setup lang="ts">
import { twMerge } from "tailwind-merge";

const { class: className, colspan } = defineProps<{ class?: string; colspan?: number }>();
</script>

<template>
  <td :colspan="colspan" :class="twMerge(['px-[var(--table-cell-padding-x,1rem)] py-[var(--table-cell-padding-y,0.625rem)] align-middle', className])">
    <slot />
  </td>
</template>
