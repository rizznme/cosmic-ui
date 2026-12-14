<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import Portal from "@/components/ui-vue/portal.vue";
import { usePresence } from "@/components/ui-vue/presence";
import type { AnimatePreset } from "@/components/ui-vue/animate";
import { SheetApiKey } from "./context";

type SheetSide = "top" | "right" | "bottom" | "left";

const { class: className, side = "right", animation } = defineProps<{
  class?: string;
  /** A preset from Animate to open and close with, in place of the fade and zoom. */
  animation?: AnimatePreset;
  side?: SheetSide;
}>();

const injectedApi = inject(SheetApiKey);
if (!injectedApi) throw new Error("Sheet parts must be used within <SheetRoot>");
const api = injectedApi;

const backdrop = usePresence(() => api.value.open);
const content = usePresence(() => api.value.open, () => animation, "--sheet-content-animation");

// Each side needs its own edge, size, border, and slide direction - the rest
// of the class list (positioning strategy, animation timing, surface) stays
// the same across all four.
const sideClasses: Record<SheetSide, string> = {
  right:
    "inset-y-0 right-0 h-full w-full max-w-sm data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
  left: "inset-y-0 left-0 h-full w-full max-w-sm data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left",
  top: "inset-x-0 top-0 w-full data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top",
  bottom:
    "inset-x-0 bottom-0 w-full data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom",
};
const framePaths = presetFrames["sheet-content"] ?? parsePaths(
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
        data-slot="sheet-content"
        :ref="content.setNode"
        :hidden="!content.present.value"
        :class="
          twMerge([
            'outline-none fixed z-50 px-[var(--sheet-content-padding-x,1.5rem)] py-[var(--sheet-content-padding-y,1.5rem)] isolate overflow-y-auto [--color-frame-1-stroke:var(--sheet-content-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--sheet-content-frame-1-fill,var(--color-background))]',
            !content.animated.value && `[&[data-state='open']]:animate-in [&[data-state='open']]:duration-300`,
            !content.animated.value && `[&[data-state='closed']]:animate-out [&[data-state='closed']]:duration-250`,
            sideClasses[side],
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
