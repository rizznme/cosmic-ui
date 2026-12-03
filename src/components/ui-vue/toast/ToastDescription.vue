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
      data-slot="toast-description"
    v-bind="api.getDescriptionProps()"
    :class="twMerge(['relative pt-[var(--toast-description-gap,0.5rem)] opacity-80 text-nowrap text-[length:var(--toast-description-text-size,inherit)] leading-[var(--toast-description-line-height,inherit)] text-[color:var(--toast-description-text-color,inherit)]', className])"
  >
    <slot />
  </div>
</template>
