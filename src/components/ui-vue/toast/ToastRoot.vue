<script setup lang="ts">
import { inject } from "vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { ToastApiKey } from "./context";

const { class: className } = defineProps<{ class?: string }>();

const injectedApi = inject(ToastApiKey);
if (!injectedApi) throw new Error("Toast parts must be used within <ToastRoot>'s <Toaster>");
const api = injectedApi;

const framePaths = presetFrames["toast"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <div
    v-bind="api.getRootProps()"
    class="[translate:var(--x)_var(--y)] [scale:var(--scale)] [z-index:var(--z-index)] [height:var(--height)] [opacity:var(--opacity)] [will-change:translate,scale] [transition:translate_400ms,_scale_400ms,_opacity_400ms] [transition-timing-function:cubic-bezier(0.21,_1.02,_0.73,_1)] data-[state=closed]:[transition:translate_400ms,_scale_400ms,_opacity_200ms] data-[state=closed]:[transition-timing-function:cubic-bezier(0.06,_0.71,_0.55,_1)]"
  >
    <div v-bind="api.getGhostBeforeProps()" />
    <div data-slot="toast"
      :class="
        twMerge([
          'relative me-1 px-[var(--toast-padding-x,1.5rem)] py-[var(--toast-padding-y,1.25rem)] font-[family-name:var(--font-cosmic,var(--font-orbitron))]',
          '[--color-frame-1-stroke:var(--toast-frame-1-stroke,var(--color-primary))]',
          '[--color-frame-1-fill:var(--toast-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]',
          '[--color-frame-2-stroke:var(--toast-frame-2-stroke,var(--color-primary))]',
          '[--color-frame-2-fill:var(--toast-frame-2-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]',
          '[--color-frame-3-stroke:var(--toast-frame-3-stroke,var(--color-accent))]',
          '[--color-frame-3-fill:var(--toast-frame-3-fill,color-mix(in_oklab,var(--color-accent)_35%,transparent))]',
          className,
        ])
      "
    >
      <Frame enable-backdrop-blur enable-view-box :paths="framePaths" />
      <slot />
    </div>
    <div v-bind="api.getGhostAfterProps()" />
  </div>
</template>
