<script setup lang="ts">
import { useAttrs, computed } from "vue";
import { twMerge } from "tailwind-merge";

defineOptions({ inheritAttrs: false });
const rawAttrs = useAttrs() as { class?: string };
const attrsWithoutClass = computed(() => {
  const { class: _class, ...rest } = rawAttrs;
  return rest;
});
</script>

<template>
  <div
      data-slot="alert-title"
    v-bind="attrsWithoutClass"
    :class="
      twMerge([
        'flex items-center font-bold w-full relative text-[length:var(--alert-title-text-size,inherit)] leading-[var(--alert-title-line-height,inherit)] text-[color:var(--alert-title-text-color,inherit)] [text-shadow:0_1px_2px_var(--alert-title-glow-color,var(--color-primary)),0_3px_2px_var(--alert-title-glow-color,var(--color-primary)),0_4px_8px_var(--alert-title-glow-color,var(--color-primary))]',
        rawAttrs.class,
      ])
    "
  >
    <slot />
  </div>
</template>
