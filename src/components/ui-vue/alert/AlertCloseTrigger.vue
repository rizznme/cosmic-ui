<script setup lang="ts">
import { inject, useAttrs, computed } from "vue";
import { twMerge } from "tailwind-merge";
import Button from "@/components/ui-vue/button.vue";
import { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { X } from "@lucide/vue";
import { AlertPresentKey } from "./context";

defineOptions({ inheritAttrs: false });
const rawAttrs = useAttrs() as { class?: string };
const attrsWithoutClass = computed(() => {
  const { class: _class, ...rest } = rawAttrs;
  return rest;
});

const present = inject(AlertPresentKey);
if (!present) throw new Error("AlertCloseTrigger must be used within <AlertRoot>");

const framePaths = [
  presetFrames["alert-close"] ?? parsePaths(
    '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","100% - 17","0"],["L","7","0"],["L","0","0% + 9.5"],["L","18","100% - 1"],["L","100% - 4","100% - 1"],["L","100%","100% - 10"],["L","100% - 17","0"]]}]'
  ),
];
</script>

<template>
  <Button
    data-slot="alert-close"
    :custom-paths="framePaths"
    v-bind="attrsWithoutClass"
    shape="flat"
    variant="accent"
    :class="
      twMerge([
        'absolute -right-1 top-2 px-[var(--alert-close-padding-x,1.25rem)] py-[var(--alert-close-padding-y,0.375rem_0.5625rem)]',
        '[--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-accent)_70%,transparent))]',
        rawAttrs.class,
      ])
    "
    @click="present = false"
  >
    <X class="size-4" />
  </Button>
</template>
