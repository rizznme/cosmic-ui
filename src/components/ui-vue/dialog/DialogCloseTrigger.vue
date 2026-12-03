<script setup lang="ts">
import { inject, useSlots } from "vue";
import { twMerge } from "tailwind-merge";
import Button from "@/components/ui-vue/button.vue";
import { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { X } from "@lucide/vue";
import { DialogApiKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(DialogApiKey);
if (!injectedApi) throw new Error("Dialog parts must be used within <DialogRoot>");
const api = injectedApi;

// React's `asChild` clones its child element to merge in the close-trigger
// props, avoiding an extra wrapper. Vue has no built-in equivalent, so a
// custom trigger element is provided via a scoped slot instead: bind
// `triggerProps` onto your own element rather than wrapping <DialogCloseTrigger>
// around it.
const hasCustomTrigger = !!useSlots().default;

const framePaths = [
  presetFrames["dialog-close"] ?? parsePaths(
    '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","100% - 17","0"],["L","7","0"],["L","0","0% + 9.5"],["L","18","100% - 1"],["L","100% - 4","100% - 1"],["L","100%","100% - 10"],["L","100% - 17","0"]]}]'
  ),
];
</script>

<template>
  <slot v-if="hasCustomTrigger" :trigger-props="api.getCloseTriggerProps()" />
  <Button
    data-slot="dialog-close"
    :custom-paths="framePaths"
    v-else
    shape="flat"
    v-bind="api.getCloseTriggerProps()"
    :class="
      twMerge([
        'absolute right-0 top-0 px-[var(--dialog-close-padding-x,1.25rem)] py-[var(--dialog-close-padding-y,0.375rem_0.5625rem)] drop-shadow-[0_0px_20px_var(--color-accent)]',
        '[--color-frame-1-stroke:var(--button-frame-1-stroke,var(--color-accent))]',
        '[--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-accent)_50%,transparent))]',
        className,
      ])
    "
  >
    <X class="size-4" />
  </Button>
</template>
