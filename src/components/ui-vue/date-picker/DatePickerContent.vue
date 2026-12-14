<script setup lang="ts">
import { computed, inject } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import Portal from "@/components/ui-vue/portal.vue";
import { usePresence } from "@/components/ui-vue/presence";
import type { AnimatePreset } from "@/components/ui-vue/animate";
import { DatePickerApiKey } from "./context";

const { class: className, animation } = defineProps<{
  class?: string;
  /** A preset from Animate to appear and disappear with. */
  animation?: AnimatePreset;
}>();

const injectedApi = inject(DatePickerApiKey);
if (!injectedApi) throw new Error("DatePicker parts must be used within <DatePickerRoot>");
const api = injectedApi;
// Zag hides it on its own; only with an animation does presence take over, to
// keep it there while it plays out.
const presence = usePresence(() => api.value.open, () => animation, "--date-picker-content-animation");
const contentProps = computed(() =>
  presence.animated.value ? { ...api.value.getContentProps(), hidden: !presence.present.value } : api.value.getContentProps(),
);
const framePaths = presetFrames["date-picker-content"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
);
</script>

<template>
  <Portal>
    <div
      v-bind="api.getPositionerProps()"
      :style="{ ...api.getPositionerProps().style, zIndex: 70 }"
    >
      <div
        v-bind="contentProps"
        :ref="presence.setNode"
        data-slot="date-picker-content"
        :class="twMerge(['relative isolate outline-none px-[var(--date-picker-content-padding-x,0.5rem)] py-[var(--date-picker-content-padding-y,0.5rem)] [--color-frame-1-stroke:var(--date-picker-content-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--date-picker-content-frame-1-fill,var(--color-background))]', className])"
      >
        <Frame class="-z-10" :paths="framePaths" />
        <slot />
      </div>
    </div>
  </Portal>
</template>
