<script lang="ts">
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
  [
    "group font-bold relative cursor-pointer transition-all outline-none",
    // Each size reads a variable an exported preset can set, falling back to the
    // stock value. One utility per axis (the variable may hold two values, e.g.
    // "2rem 1.5rem") so a px-*/py-* passed in className still replaces it.
    // The stock outline leaves room under the text, hence the taller bottom.
    "px-[var(--button-padding-x,2rem)] py-[var(--button-padding-y,0.5rem_1rem)] min-h-[var(--button-min-height,auto)] text-[length:var(--button-text-size,inherit)] leading-[var(--button-line-height,inherit)] [&>span]:gap-[var(--button-gap,0px)]",
    "[&>span]:relative [&>span]:flex [&>span]:items-center [&>span]:justify-center",
    // Hover glow, around the frames and the text alike.
    "[&:hover_svg]:[filter:drop-shadow(0_var(--button-glow,9px_7px)_var(--color-glow))] [&>span]:group-hover:[text-shadow:0_1px_2px_var(--color-glow),0_3px_2px_var(--color-glow),0_4px_8px_var(--color-glow)]",
  ],
  {
    variants: {
      // Colors work like the sizes above: a preset can set --button-frame-1-stroke
      // and so on for one variant, and the stock color is the fallback.
      variant: {
        default:
          "[--color-frame-1-stroke:var(--button-frame-1-stroke,var(--color-primary))] [--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-primary)_22%,transparent))] [--color-frame-2-stroke:var(--button-frame-2-stroke,var(--color-primary))] [--color-frame-2-fill:var(--button-frame-2-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))] text-[color:var(--button-text-color,var(--color-primary-foreground))] [--color-glow:var(--button-glow-color,color-mix(in_oklab,var(--color-primary)_50%,transparent))]",
        accent:
          "[--color-frame-1-stroke:var(--button-frame-1-stroke,var(--color-accent))] [--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-accent)_40%,transparent))] [--color-frame-2-stroke:var(--button-frame-2-stroke,var(--color-accent))] [--color-frame-2-fill:var(--button-frame-2-fill,color-mix(in_oklab,var(--color-accent)_20%,transparent))] text-[color:var(--button-text-color,var(--color-accent-foreground))] [--color-glow:var(--button-glow-color,color-mix(in_oklab,var(--color-accent)_50%,transparent))]",
        destructive:
          "[--color-frame-1-stroke:var(--button-frame-1-stroke,var(--color-destructive))] [--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-destructive)_22%,transparent))] [--color-frame-2-stroke:var(--button-frame-2-stroke,var(--color-destructive))] [--color-frame-2-fill:var(--button-frame-2-fill,color-mix(in_oklab,var(--color-destructive)_10%,transparent))] text-[color:var(--button-text-color,var(--color-destructive-foreground))] [--color-glow:var(--button-glow-color,color-mix(in_oklab,var(--color-destructive)_50%,transparent))]",
        secondary:
          "[--color-frame-1-stroke:var(--button-frame-1-stroke,var(--color-secondary))] [--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-secondary)_15%,transparent))] [--color-frame-2-stroke:var(--button-frame-2-stroke,var(--color-secondary))] [--color-frame-2-fill:var(--button-frame-2-fill,color-mix(in_oklab,var(--color-secondary)_10%,transparent))] text-[color:var(--button-text-color,var(--color-secondary-foreground))] [--color-glow:var(--button-glow-color,color-mix(in_oklab,var(--color-secondary)_50%,transparent))]",
        success:
          "[--color-frame-1-stroke:var(--button-frame-1-stroke,var(--color-success))] [--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-success)_22%,transparent))] [--color-frame-2-stroke:var(--button-frame-2-stroke,var(--color-success))] [--color-frame-2-fill:var(--button-frame-2-fill,color-mix(in_oklab,var(--color-success)_10%,transparent))] text-[color:var(--button-text-color,var(--color-success-foreground))] [--color-glow:var(--button-glow-color,color-mix(in_oklab,var(--color-success)_50%,transparent))]",
      },
      shape: {
        default: "",
        flat: "[--color-frame-2-stroke:transparent] [--color-frame-2-fill:transparent]",
        simple: "ps-8 pe-6",
        "tab-left": "",
        "tab-center": "",
        "tab-right": "",
      },
    },
    defaultVariants: {
      variant: "default",
      shape: "default",
    },
  }
);

type ButtonVariants = VariantProps<typeof buttonVariants>;

export { buttonVariants };
export type { ButtonVariants };
</script>

<script setup lang="ts">
import { computed, useAttrs } from "vue";
import { twMerge } from "tailwind-merge";
import type { Paths } from "@left4code/svg-renderer";
import Frame, { parsePaths } from "@/components/ui-vue/frame.vue";
import { presetFrames } from "@/components/ui-vue/preset";

defineOptions({ inheritAttrs: false });

const {
  class: className,
  variant = "default",
  shape = "default",
  enableBackdropBlur = false,
  enableViewBox = false,
  customPaths,
  part,
} = defineProps<{
  class?: string;
  variant?: ButtonVariants["variant"];
  shape?: ButtonVariants["shape"];
  /** Outlines to use instead of Button's own. It then stops following a preset's Button as well. */
  customPaths?: (string | Paths)[];
  /** Names this button as part of another component, which a preset can style separately. */
  part?: string;
  enableBackdropBlur?: boolean;
  enableViewBox?: boolean;
}>();

const attrs = useAttrs();
// Astro hands an island's root component an incidental `slot` prop when it's
// placed inside a named <slot> (e.g. `slot="preview"`); forwarding it onto
// the real <button> disagrees between SSR and hydration and Vue flags it as
// a mismatch. Every other attr (onClick, type, disabled, ...) still needs
// through - this used to rely on Vue's default fallthrough before
// inheritAttrs was turned off above.
const forwardedAttrs = computed(() => {
  const { slot: _slot, ...rest } = attrs;
  return rest;
});

const stockPaths = presetFrames["button"] ?? parsePaths(
  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","17","0"],["L","100% - 7","0"],["L","100% + 0","0% + 9.5"],["L","100% - 18","100% - 6"],["L","4","100% - 6"],["L","0","100% - 15"],["L","17","0"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","9","100% - 6"],["L","100% - 22","100% - 6"],["L","100% - 25","100% + 0"],["L","12","100% + 0"],["L","9","100% - 6"]]}]'
);

const defaultShapePaths = computed(() => (part && presetFrames[part]) || stockPaths);

const simpleShapePaths = parsePaths(
  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","17","0"],["L","100% - 0","0"],["L","100% - 0","100% - 6"],["L","0% + 3","100% - 6"],["L","0% - 0","100% - 16"],["L","17","0"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","8","100% - 6"],["L","100% - 5","100% - 6"],["L","100% - 7","100% - 0"],["L","10","100% - 0"],["L","8","100% - 6"]]}]'
);

const resolvedCustomPaths = computed(() => customPaths?.map((p) => (typeof p === "string" ? parsePaths(p) : p)) ?? []);
</script>

<template>
  <button
    :data-slot="part ?? 'button'"
    :data-button="customPaths ? undefined : variant"
    v-bind="forwardedAttrs"
    :class="twMerge(buttonVariants({ variant, shape, className }))"
  >
    <div class="absolute inset-0">
      <Frame
        v-if="!customPaths && (shape == 'default' || shape == 'flat')"
        :enable-backdrop-blur="enableBackdropBlur"
        :enable-view-box="enableViewBox"
        :paths="defaultShapePaths"
      />
      <Frame
        v-if="!customPaths && shape == 'simple'"
        :enable-backdrop-blur="enableBackdropBlur"
        :enable-view-box="enableViewBox"
        :paths="simpleShapePaths"
      />
      <Frame v-for="(p, i) in resolvedCustomPaths" :key="i" :paths="p" />
    </div>
    <span><slot /></span>
  </button>
</template>
