<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { animate, type AnimateHandle, type AnimatePreset } from "./core";

/**
 * Plays a sci-fi preset on whatever it wraps: in when it appears, out when
 * `show` turns false.
 *
 * Plays in again whenever `preset`, `delay` or `duration` change; to replay
 * with the same ones, change its `key`.
 */
const props = withDefaults(
  defineProps<{
    /** Which preset to play. */
    preset: AnimatePreset;
    /**
     * Whether it is there. Turning it false plays the preset backwards, then
     * removes what it wraps; turning it true again plays it in.
     */
    show?: boolean;
    /** Milliseconds before it starts. Stagger a list by giving each a bigger one. */
    delay?: number;
    /** Milliseconds it runs. Each preset has its own default, around 600 in and 420 out. */
    duration?: number;
    /** The colours "color-flash" goes through, any CSS colour or var(). */
    colors?: string[];
    /** "visible" waits until it scrolls into view; "mount" plays at once. */
    trigger?: "visible" | "mount";
    /** The tag to render. A block-level div unless you say otherwise. */
    as?: string;
  }>(),
  { show: true, trigger: "visible", as: "div" },
);

/** After it has played in or out to the end. */
const emit = defineEmits<{ finish: [direction: "in" | "out"] }>();

const el = ref<HTMLElement | null>(null);
// Still in the page: stays true through the way out.
const mounted = ref(props.show);
// Hidden until it plays in, so it never shows for a frame before it enters.
const started = ref(false);
let handle: AnimateHandle | undefined;
let io: IntersectionObserver | undefined;

const options = () => ({ delay: props.delay, duration: props.duration, colors: props.colors });

function stop() {
  io?.disconnect();
  io = undefined;
  handle?.cancel();
  handle = undefined;
}

function playIn() {
  if (!el.value) return;
  const current = (handle = animate(el.value, props.preset, options()));
  started.value = true;
  current.finished.then((ended) => ended && emit("finish", "in"));
}

function enter() {
  stop();
  if (!el.value) return;
  if (props.trigger === "mount" || typeof IntersectionObserver === "undefined") return playIn();

  io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io?.disconnect();
      playIn();
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  io.observe(el.value);
}

function leave() {
  stop();
  // Never seen (still waiting to scroll into view): nothing to play out.
  if (!el.value || !started.value) {
    mounted.value = false;
    return;
  }
  const current = (handle = animate(el.value, props.preset, { ...options(), delay: 0, direction: "out" }));
  current.finished.then((ended) => {
    if (!ended) return;
    mounted.value = false;
    started.value = false;
    emit("finish", "out");
  });
}

watch(
  () => props.show,
  async (show) => {
    if (!show) return leave();
    mounted.value = true;
    await nextTick();
    enter();
  },
);
// Colours by value: a new array literal on every render must not replay it.
watch(
  () => [props.preset, props.delay, props.duration, props.colors?.join("|"), props.trigger].join(),
  () => props.show && enter(),
);
onMounted(() => props.show && enter());
onBeforeUnmount(stop);
</script>

<template>
  <component v-if="mounted" :is="as" ref="el" :style="started ? undefined : { opacity: 0 }">
    <slot />
  </component>
</template>
