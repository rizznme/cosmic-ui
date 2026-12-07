<script setup lang="ts">
import { computed, provide, useAttrs, useId } from "vue";
import { useMachine, normalizeProps } from "@zag-js/vue";
import * as datePickerMachine from "@zag-js/date-picker";
import { DatePickerApiKey } from "./context";

defineOptions({ inheritAttrs: false });
const rawAttrs = useAttrs() as Partial<datePickerMachine.Props>;
const id = useId();

// Zag counts days in UTC unless told otherwise, so east of UTC "today" (and the
// presets built on it) stays yesterday until UTC midnight: 07:00 in Jakarta.
// The days are the viewer's, unless a timeZone is passed.
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

const service = useMachine(
  datePickerMachine.machine,
  computed(() => ({ id, timeZone, ...rawAttrs }))
);
const api = computed(() => datePickerMachine.connect(service, normalizeProps));

provide(DatePickerApiKey, api);
</script>

<template>
  <slot />
</template>
