<script setup lang="ts">
/* A board's map as one strip of buttons after the word "Map", on windows too
   narrow for the tab row's menu (MapMenu); the switch is in base.css. In a
   phone's control rows (PageControls) it is a menu, `Map SL1`. */

import ChoicePicker from '@/components/ui/ChoicePicker.vue'
import type { Segment } from '@/components/ui/SegmentedPicker.vue'
import { useControlPlace } from '@/composables/usePageControls'
import { useI18nStore } from '@/stores/i18n'

defineProps<{
  maps: readonly Segment[]
}>()

const emit = defineEmits<{ select: [map: string] }>()

const i18n = useI18nStore()
const place = useControlPlace()
</script>

<template>
  <ChoicePicker
    v-if="place"
    :segments="maps"
    :lead="i18n.t('app.map')"
    :label="i18n.t('app.map')"
    @select="emit('select', $event)"
  />
  <!-- The root sets no display of its own, so base.css's rule that hides it
       holds whichever stylesheet loads last. -->
  <div v-else class="map-strip">
    <div class="map-buttons">
      <span class="map-label" aria-hidden="true">{{ i18n.t('app.map') }}</span>
      <ChoicePicker
        small
        :segments="maps"
        :label="i18n.t('app.map')"
        @select="emit('select', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.map-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-sm);
}

.map-label {
  color: var(--color-text-secondary);
  font-size: var(--control-font-size);
  font-weight: var(--control-font-weight);
}
</style>
