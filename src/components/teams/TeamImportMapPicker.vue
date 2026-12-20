<script setup lang="ts">
/* A board's map in the import: a menu of every map drawn as the maps list
   draws it, since a map's name does not tell its layout. */

import { computed } from 'vue'

import ArenaPreviewGrid from '@/components/grid/ArenaPreviewGrid.vue'
import DropdownSelect from '@/components/ui/DropdownSelect.vue'
import { MAPS } from '@/lib/maps'
import { useI18nStore } from '@/stores/i18n'
import { mapDisplayName } from '@/utils/nameFormatting'

const { map } = defineProps<{ map: string }>()

const emit = defineEmits<{ select: [map: string] }>()

const i18n = useI18nStore()

const label = computed(() => mapDisplayName(i18n.t, map, MAPS[map]?.name ?? map))
</script>

<template>
  <DropdownSelect v-slot="{ close }" class="map-picker" variant="dark" floating click-only :label>
    <!-- The menu is dark in both looks. -->
    <ArenaPreviewGrid
      class="map-picker-maps"
      data-theme="dark"
      :selected="map"
      @arena-selected="(emit('select', $event), close())"
    />
  </DropdownSelect>
</template>

<style scoped>
.map-picker {
  --dropdown-trigger-width: 100%;
}

.map-picker-maps {
  --arena-thumbnail-size: 88px;
  --arena-thumbnail-columns: 3;
  width: min(37rem, calc(100vw - 2rem));
  padding: var(--spacing-sm);
}
</style>
