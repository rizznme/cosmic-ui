<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Button from "@/components/ui-vue/button.vue";
import { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { X } from "@lucide/vue";
import { ToastApiKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(ToastApiKey);
if (!injectedApi) throw new Error("Toast parts must be used within <ToastRoot>'s <Toaster>");
const api = injectedApi;

const framePaths = [
  presetFrames["toast-close"] ?? parsePaths(
    '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","100% - 17","0"],["L","7","0"],["L","0","0% + 9.5"],["L","18","100% - 1"],["L","100% - 4","100% - 1"],["L","100%","100% - 10"],["L","100% - 17","0"]]}]'
  ),
];
</script>

<template>
  <Button
    data-slot="toast-close"
    :custom-paths="framePaths"
    v-bind="api.getCloseTriggerProps()"
    shape="flat"
    variant="accent"
    enable-view-box
    :class="
      twMerge([
        'absolute right-2 -top-1.5 px-[var(--toast-close-padding-x,1rem)] py-[var(--toast-close-padding-y,0.375rem_0.5625rem)]',
        '[--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-accent)_70%,transparent))]',
        className,
      ])
    "
  >
    <X class="size-4" />
  </Button>
</template>
