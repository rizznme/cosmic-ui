<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import { ToastApiKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(ToastApiKey);
if (!injectedApi) throw new Error("Toast parts must be used within <ToastRoot>'s <Toaster>");
const api = injectedApi;
</script>

<template>
  <div
      data-slot="toast-title"
    v-bind="api.getTitleProps()"
    :class="
      twMerge([
        'flex items-center font-bold w-full relative text-nowrap text-[length:var(--toast-title-text-size,inherit)] leading-[var(--toast-title-line-height,inherit)] text-[color:var(--toast-title-text-color,inherit)] [text-shadow:0_1px_2px_var(--toast-title-glow-color,var(--color-primary)),0_3px_2px_var(--toast-title-glow-color,var(--color-primary)),0_4px_8px_var(--toast-title-glow-color,var(--color-primary))]',
        className,
      ])
    "
  >
    <slot />
  </div>
</template>
