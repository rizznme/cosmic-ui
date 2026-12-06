<script setup lang="ts">
import { computed, provide, useAttrs, useId } from "vue";
import { useMachine, normalizeProps } from "@zag-js/vue";
import * as avatarMachine from "@zag-js/avatar";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";
import { AvatarApiKey } from "./context";

defineOptions({ inheritAttrs: false });
const rawAttrs = useAttrs() as Partial<avatarMachine.Props> & { class?: string };
const id = useId();

const machineProps = computed(() => {
  const { class: _class, ...rest } = rawAttrs;
  return { id, ...rest };
});
const service = useMachine(avatarMachine.machine, machineProps);
const api = computed(() => avatarMachine.connect(service, normalizeProps));

provide(AvatarApiKey, api);
const framePaths = presetFrames["avatar"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <span
    v-bind="api.getRootProps()"
    data-slot="avatar"
    :class="
      twMerge([
        'relative isolate inline-flex size-[var(--avatar-size,2.5rem)] text-[length:var(--avatar-text-size,inherit)] leading-[var(--avatar-line-height,inherit)] items-center justify-center overflow-hidden [--color-frame-1-stroke:var(--avatar-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--avatar-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]',
        rawAttrs.class,
      ])
    "
  >
    <Frame class="-z-10" :paths="framePaths" />
    <slot />
  </span>
</template>
