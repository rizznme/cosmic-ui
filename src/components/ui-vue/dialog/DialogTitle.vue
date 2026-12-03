<script setup lang="ts">
import { inject, useAttrs, computed } from "vue";
import { twMerge } from "tailwind-merge";
import { DialogApiKey } from "./context";

defineOptions({ inheritAttrs: false });
const rawAttrs = useAttrs() as { class?: string };
const attrsWithoutClass = computed(() => {
  const { class: _class, ...rest } = rawAttrs;
  return rest;
});

const injectedApi = inject(DialogApiKey);
if (!injectedApi) throw new Error("Dialog parts must be used within <DialogRoot>");
const api = injectedApi;
</script>

<template>
  <div
      data-slot="dialog-title"
    v-bind="{ ...api.getTitleProps(), ...attrsWithoutClass }"
    :class="
      twMerge([
        'font-bold text-[length:var(--dialog-title-text-size,var(--text-lg))] leading-[var(--dialog-title-line-height,var(--text-lg--line-height))] text-[color:var(--dialog-title-text-color,inherit)] [text-shadow:0_1px_2px_var(--dialog-title-glow-color,var(--color-primary)),0_3px_2px_var(--dialog-title-glow-color,var(--color-primary)),0_4px_8px_var(--dialog-title-glow-color,var(--color-primary))] relative',
        rawAttrs.class,
      ])
    "
  >
    <slot />
  </div>
</template>
