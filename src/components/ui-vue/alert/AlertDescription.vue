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
      data-slot="alert-description" v-bind="attrsWithoutClass" :class="twMerge(['relative pt-[var(--alert-description-gap,0.5rem)] opacity-80 text-[length:var(--alert-description-text-size,inherit)] leading-[var(--alert-description-line-height,inherit)] text-[color:var(--alert-description-text-color,inherit)]', rawAttrs.class])">
    <slot />
  </div>
</template>
