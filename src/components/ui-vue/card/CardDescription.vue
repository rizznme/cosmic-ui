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
    data-slot="card-description"
    v-bind="attrsWithoutClass"
    :class="
      twMerge([
        'relative pt-[var(--card-description-gap,0.5rem)] opacity-80 text-[length:var(--card-description-text-size,inherit)] leading-[var(--card-description-line-height,inherit)] text-[color:var(--card-description-text-color,inherit)]',
        rawAttrs.class,
      ])
    "
  >
    <slot />
  </div>
</template>
