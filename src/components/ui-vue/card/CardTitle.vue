<script setup lang="ts">
import { useAttrs, computed } from "vue";
import { twMerge } from "tailwind-merge";

defineOptions({ inheritAttrs: false });
const rawAttrs = useAttrs() as { class?: string; slot?: string };
const attrsWithoutClass = computed(() => {
  const { class: _class, slot: _slot, ...rest } = rawAttrs;
  return rest;
});
</script>

<template>
  <div
    data-slot="card-title"
    v-bind="attrsWithoutClass"
    :class="
      twMerge([
        'relative flex items-center font-bold text-[length:var(--card-title-text-size,inherit)] leading-[var(--card-title-line-height,inherit)] text-[color:var(--card-title-text-color,inherit)] [text-shadow:0_1px_2px_var(--card-title-glow-color,var(--color-primary)),0_3px_2px_var(--card-title-glow-color,var(--color-primary)),0_4px_8px_var(--card-title-glow-color,var(--color-primary))]',
        rawAttrs.class,
      ])
    "
  >
    <slot />
  </div>
</template>
