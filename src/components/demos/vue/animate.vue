<script setup lang="ts">
import { ref } from "vue";
import { Animate, animatePresets, type AnimatePreset } from "@/components/ui-vue/animate";
import Button from "@/components/ui-vue/button.vue";
import { MenuRoot, MenuTrigger, MenuContent, MenuItem } from "@/components/ui-vue/menu";
import { FilePenLine, CopySlash, Eraser, PenLine } from "@lucide/vue";

// Root here is a plain <div>, not a component - Astro's incidental `slot`
// prop (from being placed in a named <slot>, e.g. `slot="preview"`) would
// otherwise land on it directly and trip a dev-only hydration mismatch.
defineOptions({ inheritAttrs: false });

const run = ref(0);
const show = ref(true);
const picked = ref<AnimatePreset>("glitch");

function replay() {
  show.value = true;
  run.value++;
}
</script>

<template>
  <div class="flex flex-col md:flex-row items-center gap-12">
    <div :key="run" class="grid grid-cols-3 gap-x-6 gap-y-5">
      <button
        v-for="(preset, i) in animatePresets"
        :key="preset"
        type="button"
        :aria-pressed="picked === preset"
        class="group flex flex-col items-center gap-3 w-28 cursor-pointer"
        @click="picked = preset"
      >
        <Animate as="span" :preset="preset" :show="show" :delay="i * 70" class="block size-10 bg-foreground" />
        <span
          class="text-[10px] uppercase tracking-widest text-foreground/60 group-hover:text-foreground group-aria-pressed:text-primary"
        >
          {{ preset }}
        </span>
      </button>
    </div>
    <div class="flex flex-col gap-3 w-56">
      <MenuRoot>
        <MenuTrigger class="w-full">
          <PenLine class="size-4 me-2.5" /> Open with {{ picked }}
        </MenuTrigger>
        <MenuContent :animation="picked">
          <MenuItem value="edit">
            <FilePenLine class="size-4 me-2.5" /> Edit
          </MenuItem>
          <MenuItem value="duplicate">
            <CopySlash class="size-4 me-2.5" /> Duplicate
          </MenuItem>
          <MenuItem value="delete">
            <Eraser class="size-4 me-2.5" /> Delete
          </MenuItem>
        </MenuContent>
      </MenuRoot>
      <div class="flex gap-3">
        <Button shape="simple" class="flex-1" @click="show = !show">{{ show ? "Hide" : "Show" }}</Button>
        <Button shape="simple" class="flex-1" @click="replay">Replay</Button>
      </div>
    </div>
  </div>
</template>
