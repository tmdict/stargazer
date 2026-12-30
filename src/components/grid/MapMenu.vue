<script setup lang="ts">
/* A board's map as a menu: at the end of the tab row, and in a phone's control
   rows (PageControls), where the tab row shows none. */

import DropdownSelect, { type DropdownItem } from '@/components/ui/DropdownSelect.vue'
import { useControlPlace } from '@/composables/usePageControls'

defineProps<{
  label: string
  maps: readonly DropdownItem[]
}>()

const emit = defineEmits<{ select: [map: string] }>()

const place = useControlPlace()
</script>

<template>
  <DropdownSelect
    class="map-menu"
    :variant="place ? 'pill' : 'tab'"
    :floating="place !== null"
    :label
    :items="maps"
    @select="emit('select', $event)"
  />
</template>

<style scoped>
@media (max-width: 768px) {
  .map-menu.tab {
    display: none;
  }
}
</style>
