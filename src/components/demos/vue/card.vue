<script setup lang="ts">
import Button from "@/components/ui-vue/button.vue";
import { Card, CardDescription, CardTitle } from "@/components/ui-vue/card";
import { Rocket } from "@lucide/vue";
</script>

<template>
  <Card class="max-w-80">
    <CardTitle>
      <Rocket class="flex-none size-4 me-2.5" /> Next launch
    </CardTitle>
    <CardDescription>Everything is ready. Leaves in 4 hours.</CardDescription>
    <Button class="mt-5 w-full">See details</Button>
  </Card>
</template>
