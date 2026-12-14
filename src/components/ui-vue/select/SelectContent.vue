<script setup lang="ts">
import { computed, inject } from "vue";
import { twMerge } from "tailwind-merge";
import Portal from "@/components/ui-vue/portal.vue";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { usePresence } from "@/components/ui-vue/presence";
import type { AnimatePreset } from "@/components/ui-vue/animate";
import { SelectApiKey } from "./context";

const { class: className, animation } = defineProps<{
  class?: string;
  /** A preset from Animate to open and close with, in place of the fade and zoom. */
  animation?: AnimatePreset;
}>();

const injectedApi = inject(SelectApiKey);
if (!injectedApi) throw new Error("Select parts must be used within <SelectRoot>");
const api = injectedApi;

const presence = usePresence(() => api.value.open, () => animation, "--select-content-animation");

const positionerStyle = computed(() => ({
  ...api.value.getPositionerProps().style,
  zIndex: 70,
}));

const framePaths = presetFrames["select-content"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
);
</script>

<template>
  <Portal>
    <div v-bind="api.getPositionerProps()" :style="positionerStyle">
      <div
        data-slot="select-content"
    v-bind="api.getContentProps()"
        :ref="presence.setNode"
        :hidden="!presence.present.value"
        :class="
          twMerge([
            'group relative min-w-[max(var(--reference-width),var(--select-content-min-width,0px))] px-[var(--select-content-padding-x,0.25rem)] py-[var(--select-content-padding-y,0.25rem)] outline-none data-[placement^=bottom]:mt-[calc(var(--select-content-gap,4px)-8px)] data-[placement^=top]:mb-[calc(var(--select-content-gap,4px)-8px)]',
            !presence.animated.value && `[&[data-state='open']]:animate-in [&[data-state='open']]:zoom-in-80 [&[data-state='open']]:fade-in-0 [&[data-state='open']]:duration-200 [&[data-state='open'][data-placement='bottom-start']]:slide-in-from-top-2 [&[data-state='open'][data-placement='left-start']]:slide-in-from-right-2 [&[data-state='open'][data-placement='right-start']]:slide-in-from-left-2 [&[data-state='open'][data-placement='top-start']]:slide-in-from-bottom-2`,
            !presence.animated.value && `[&[data-state='closed']]:animate-out [&[data-state='closed']]:zoom-out-80 [&[data-state='closed']]:fade-out-0 [&[data-state='closed']]:duration-200`,
            '[--color-frame-1-stroke:var(--select-content-frame-1-stroke,var(--color-primary))]',
            '[--color-frame-1-fill:var(--select-content-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]',
            '[--color-frame-2-stroke:var(--select-content-frame-2-stroke,var(--color-accent))]',
            '[--color-frame-2-fill:var(--select-content-frame-2-fill,color-mix(in_oklab,var(--color-accent)_40%,transparent))]',
            '[--color-frame-3-stroke:var(--select-content-frame-3-stroke,var(--color-accent))]',
            '[--color-frame-3-fill:var(--select-content-frame-3-fill,color-mix(in_oklab,var(--color-accent)_40%,transparent))]',
            '[--color-frame-4-stroke:var(--select-content-frame-4-stroke,var(--color-accent))]',
            '[--color-frame-4-fill:var(--select-content-frame-4-fill,color-mix(in_oklab,var(--color-accent)_40%,transparent))]',
            className,
          ])
        "
      >
        <div class="absolute inset-0 group-data-[placement=top-start]:scale-y-[-1]">
          <Frame :paths="framePaths" enable-backdrop-blur />
        </div>
        <div class="relative flex flex-col gap-[var(--select-content-item-gap,0.125rem)]">
          <slot />
        </div>
      </div>
    </div>
  </Portal>
</template>
