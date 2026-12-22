<script setup lang="ts">
/* One control of a page, or several that belong together, and its place on a
   phone (usePageControls). In a wide layout its content is where the page wrote
   it. The content is moved between the two, not built again, so an open window
   or a half-typed name outlasts a phone being turned. `grow` gives it the room
   its row has left. The items of a place stand in the order they were mounted,
   so a control that comes and goes takes its `v-if` inside the item; `order`
   moves one before (negative) or after the rest. */

import { computed } from 'vue'

import {
  provideControlPlace,
  usePageControls,
  type ControlPlace,
} from '@/composables/usePageControls'

const {
  place,
  grow = false,
  order = 0,
} = defineProps<{
  place: ControlPlace
  grow?: boolean
  order?: number
}>()

defineSlots<{ default?(props: { placed: boolean }): unknown }>()

const controls = usePageControls()
const target = computed(() => controls?.places[place].value ?? null)
const placed = computed(() => target.value !== null)
provideControlPlace(computed(() => (placed.value ? place : null)))
</script>

<template>
  <!-- On a pre-rendered page Vue needs a real target even while disabled. -->
  <Teleport :to="target ?? 'body'" :disabled="!placed">
    <div
      class="page-control"
      :class="[`at-${place}`, { placed, grow }]"
      :style="{ '--control-order': order }"
    >
      <slot :placed />
    </div>
  </Teleport>
</template>

<style scoped>
.page-control {
  display: contents;
}

.page-control.placed > :deep(*) {
  order: var(--control-order);
}

.page-control.placed.grow > :deep(*) {
  flex: 1 1 0;
  min-width: var(--phone-control-grow-min);
}
</style>
