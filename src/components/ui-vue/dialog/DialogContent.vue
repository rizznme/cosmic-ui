<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Portal from "@/components/ui-vue/portal.vue";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { usePresence } from "@/components/ui-vue/presence";
import { DialogApiKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(DialogApiKey);
if (!injectedApi) throw new Error("Dialog parts must be used within <DialogRoot>");
const api = injectedApi;

const backdrop = usePresence(() => api.value.open);
const content = usePresence(() => api.value.open);

const framePaths = presetFrames["dialog-content"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <Portal>
    <div
      v-bind="api.getBackdropProps()"
      :ref="backdrop.setNode"
      :hidden="!backdrop.present.value"
      class="fixed inset-0 bg-background/80 z-50 [&[data-state='open']]:animate-in [&[data-state='open']]:fade-in-0 [&[data-state='closed']]:animate-out [&[data-state='closed']]:fade-out-0"
    />
    <div v-bind="api.getPositionerProps()">
      <div
        data-slot="dialog-content"
    v-bind="api.getContentProps()"
        :ref="content.setNode"
        :hidden="!content.present.value"
        :class="
          twMerge([
            `outline-none backdrop-blur-sm fixed top-[50%] left-[50%] z-50 w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] sm:max-w-[var(--dialog-content-max-width,32rem)] px-[var(--dialog-content-padding-x,3.5rem)] py-[var(--dialog-content-padding-y,2.75rem_3.5rem)]`,
            `[&[data-state='open']]:animate-in [&[data-state='open']]:fade-in-0 [&[data-state='open']]:zoom-in-80 [&[data-state='open']]:duration-250`,
            `[&[data-state='closed']]:animate-out [&[data-state='closed']]:fade-out-0 [&[data-state='closed']]:zoom-out-80 [&[data-state='closed']]:duration-400`,
            '[--color-frame-1-stroke:var(--dialog-content-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_50%,transparent))]',
            '[--color-frame-1-fill:var(--dialog-content-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]',
            '[--color-frame-2-stroke:var(--dialog-content-frame-2-stroke,var(--color-accent))]',
            '[--color-frame-2-fill:var(--dialog-content-frame-2-fill,color-mix(in_oklab,var(--color-accent)_20%,transparent))]',
            '[--color-frame-3-stroke:var(--dialog-content-frame-3-stroke,var(--color-accent))]',
            '[--color-frame-3-fill:var(--dialog-content-frame-3-fill,color-mix(in_oklab,var(--color-accent)_20%,transparent))]',
            '[--color-frame-4-stroke:var(--dialog-content-frame-4-stroke,var(--color-accent))]',
            '[--color-frame-4-fill:var(--dialog-content-frame-4-fill,color-mix(in_oklab,var(--color-accent)_20%,transparent))]',
            '[--color-frame-5-stroke:var(--dialog-content-frame-5-stroke,color-mix(in_oklab,var(--color-primary)_23%,transparent))]',
            '[--color-frame-5-fill:var(--dialog-content-frame-5-fill,transparent)]',
            className,
          ])
        "
      >
        <Frame class="[filter:drop-shadow(0_25px_25px_var(--dialog-content-glow-color,color-mix(in_oklab,var(--color-primary)_50%,transparent)))]" :paths="framePaths" />
        <slot />
      </div>
    </div>
  </Portal>
</template>
