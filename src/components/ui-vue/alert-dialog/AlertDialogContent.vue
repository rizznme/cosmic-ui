<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import Portal from "@/components/ui-vue/portal.vue";
import { usePresence } from "@/components/ui-vue/presence";
import type { AnimatePreset } from "@/components/ui-vue/animate";
import { AlertDialogApiKey } from "./context";

const { class: className, animation } = defineProps<{
  class?: string;
  /** A preset from Animate to open and close with, in place of the fade and zoom. */
  animation?: AnimatePreset;
}>();

const injectedApi = inject(AlertDialogApiKey);
if (!injectedApi)
  throw new Error("AlertDialog parts must be used within <AlertDialogRoot>");
const api = injectedApi;

const backdrop = usePresence(() => api.value.open);
const content = usePresence(() => api.value.open, () => animation, "--alert-dialog-content-animation");
const framePaths = presetFrames["alert-dialog-content"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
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
        v-bind="api.getContentProps()"
        data-slot="alert-dialog-content"
        :ref="content.setNode"
        :hidden="!content.present.value"
        :class="
          twMerge([
            `outline-none fixed top-[50%] left-[50%] z-50 w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] sm:max-w-[var(--alert-dialog-content-max-width,32rem)] px-[var(--alert-dialog-content-padding-x,1.5rem)] py-[var(--alert-dialog-content-padding-y,1.5rem)] isolate [--color-frame-1-stroke:var(--alert-dialog-content-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--alert-dialog-content-frame-1-fill,var(--color-background))]`,
            !content.animated.value && `[&[data-state='open']]:animate-in [&[data-state='open']]:fade-in-0 [&[data-state='open']]:zoom-in-80 [&[data-state='open']]:duration-250`,
            !content.animated.value && `[&[data-state='closed']]:animate-out [&[data-state='closed']]:fade-out-0 [&[data-state='closed']]:zoom-out-80 [&[data-state='closed']]:duration-400`,
            className,
          ])
        "
      >
        <Frame class="-z-10" :paths="framePaths" />
        <slot />
      </div>
    </div>
  </Portal>
</template>
