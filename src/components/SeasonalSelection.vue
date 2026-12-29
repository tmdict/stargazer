<script setup lang="ts">
/* The Arena tab's Seasonal list: the season's phantimals and artifacts, with a
   filter by mechanic. */

import { computed } from 'vue'

import ArtifactSelection from './ArtifactSelection.vue'
import ItemFilterStrip from './ItemFilterStrip.vue'
import PhantimalSelection from './PhantimalSelection.vue'
import PageControls from './ui/PageControls.vue'
import { useListFilters } from '@/composables/useCharacterFilters'
import type { ArtifactType } from '@/lib/types/artifact'
import type { PhantimalType } from '@/lib/types/phantimal'

const { artifacts, phantimals, isDraggable } = defineProps<{
  artifacts: readonly ArtifactType[]
  phantimals: readonly PhantimalType[]
  isDraggable?: boolean
}>()

const listed = computed(() =>
  [...phantimals, ...artifacts].map((item) => ({ item, tags: item.tags ?? {} })),
)
const { mechanicFilter, filtered } = useListFilters(listed)

const left = computed(() => new Set<unknown>(filtered.value.map(({ item }) => item)))
const shownPhantimals = computed(() => phantimals.filter((item) => left.value.has(item)))
const shownArtifacts = computed(() => artifacts.filter((item) => left.value.has(item)))
</script>

<template>
  <div class="seasonal-list">
    <PageControls>
      <ItemFilterStrip v-model="mechanicFilter" :listed />
      <PhantimalSelection :phantimals="shownPhantimals" :is-draggable />
      <ArtifactSelection :artifacts="shownArtifacts" />
    </PageControls>
  </div>
</template>
