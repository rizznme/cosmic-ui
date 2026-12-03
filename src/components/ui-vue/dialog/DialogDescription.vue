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
      data-slot="dialog-description"
    v-bind="{ ...api.getDescriptionProps(), ...attrsWithoutClass }"
    :class="twMerge(['opacity-80 pt-[var(--dialog-description-gap,0.5rem)] pb-2 relative text-[length:var(--dialog-description-text-size,inherit)] leading-[var(--dialog-description-line-height,inherit)] text-[color:var(--dialog-description-text-color,inherit)]', rawAttrs.class])"
  >
    <slot />
  </div>
</template>
