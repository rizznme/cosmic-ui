<script setup lang="ts">
import { computed, useAttrs, useId } from "vue";
import { useMachine, normalizeProps } from "@zag-js/vue";
import * as paginationMachine from "@zag-js/pagination";
import { ChevronLeft, ChevronRight } from "@lucide/vue";
import { twMerge } from "tailwind-merge";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";

defineOptions({ inheritAttrs: false });
const rawAttrs = useAttrs() as Partial<paginationMachine.Props> & { class?: string };
const id = useId();

const machineProps = computed(() => {
  const { class: _class, ...rest } = rawAttrs;
  return { id, ...rest };
});
const service = useMachine(paginationMachine.machine, machineProps);
const api = computed(() => paginationMachine.connect(service, normalizeProps));
const framePaths = presetFrames["pagination-item"] ?? parsePaths(
  '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
);
</script>

<template>
  <div v-bind="api.getRootProps()" :class="twMerge(['flex items-center gap-1.5', rawAttrs.class])">
    <button
      v-bind="api.getPrevTriggerProps()"
      data-slot="pagination-item"
      class="relative isolate size-[var(--pagination-item-size,2rem)] text-[length:var(--pagination-item-text-size,inherit)] leading-[var(--pagination-item-line-height,inherit)] flex items-center justify-center hover:bg-primary/10 [--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--pagination-item-frame-1-fill,transparent)] data-[selected]:[--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,var(--color-primary))] data-[selected]:[--color-frame-1-fill:var(--pagination-item-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))] disabled:opacity-30 disabled:pointer-events-none"
    >
      <Frame class="-z-10" :paths="framePaths" />
      <ChevronLeft class="size-4" />
    </button>
    <template v-for="(page, i) in api.pages" :key="i">
      <button
        v-if="page.type === 'page'"
        v-bind="api.getItemProps(page)"
        data-slot="pagination-item"
        class="relative isolate size-[var(--pagination-item-size,2rem)] text-[length:var(--pagination-item-text-size,inherit)] leading-[var(--pagination-item-line-height,inherit)] flex items-center justify-center hover:bg-primary/10 [--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--pagination-item-frame-1-fill,transparent)] data-[selected]:[--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,var(--color-primary))] data-[selected]:[--color-frame-1-fill:var(--pagination-item-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]"
      >
        <Frame class="-z-10" :paths="framePaths" />
        {{ page.value }}
      </button>
      <span
        v-else
        v-bind="api.getEllipsisProps({ index: i })"
        class="size-[var(--pagination-item-size,2rem)] flex items-center justify-center"
      >
        &#8230;
      </span>
    </template>
    <button
      v-bind="api.getNextTriggerProps()"
      data-slot="pagination-item"
      class="relative isolate size-[var(--pagination-item-size,2rem)] text-[length:var(--pagination-item-text-size,inherit)] leading-[var(--pagination-item-line-height,inherit)] flex items-center justify-center hover:bg-primary/10 [--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--pagination-item-frame-1-fill,transparent)] data-[selected]:[--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,var(--color-primary))] data-[selected]:[--color-frame-1-fill:var(--pagination-item-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))] disabled:opacity-30 disabled:pointer-events-none"
    >
      <Frame class="-z-10" :paths="framePaths" />
      <ChevronRight class="size-4" />
    </button>
  </div>
</template>
