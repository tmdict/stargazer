<script setup lang="ts">
/* The Arena tab's Seasonal list: the season's phantimals and artifacts, with a
   filter by tag. */

import { computed } from 'vue'

import ArtifactSelection from './ArtifactSelection.vue'
import PhantimalSelection from './PhantimalSelection.vue'
import TagFilterChips from './TagFilterChips.vue'
import { useTagFilter } from '@/composables/useTagFilter'
import type { ArtifactType } from '@/lib/types/artifact'
import type { PhantimalType } from '@/lib/types/phantimal'

const { artifacts, phantimals, isDraggable } = defineProps<{
  artifacts: readonly ArtifactType[]
  phantimals: readonly PhantimalType[]
  isDraggable?: boolean
}>()

const { picked, toggle, chips, shown } = useTagFilter(() => [...phantimals, ...artifacts])

const shownPhantimals = computed(() => shown(phantimals))
const shownArtifacts = computed(() => shown(artifacts))
</script>

<template>
  <div class="seasonal-list">
    <TagFilterChips :chips :picked @toggle="toggle" />
    <PhantimalSelection :phantimals="shownPhantimals" :is-draggable />
    <ArtifactSelection :artifacts="shownArtifacts" />
  </div>
</template>
