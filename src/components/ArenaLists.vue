<script setup lang="ts">
/* The Arena tab's pane: the lists a board is built from, one on show at a time.
   The tab strip offers the lists as the tab's secondary tabs, so the host holds
   which one is open. Every list stays mounted, so its filters outlast a look at
   another list. The maps list is the host's own, through the `maps` slot, and
   so is the Opening list on the Arena page, through `opening`. */

import CharacterSelection from './CharacterSelection.vue'
import CharmSelection from './charm/CharmSelection.vue'
import SeasonalSelection from './SeasonalSelection.vue'
import type { ArtifactType } from '@/lib/types/artifact'
import type { CharacterType } from '@/lib/types/character'
import type { PhantimalType } from '@/lib/types/phantimal'
import type { ArenaList } from '@/utils/arenaLists'

const {
  list,
  characters,
  artifacts,
  phantimals,
  // Internal flex-fill + own scroll on wide screens (the Arena's height-capped
  // column). Off when the lists flow in normal page height (the Teams page).
  scrollable = true,
} = defineProps<{
  list: ArenaList
  characters: readonly CharacterType[]
  artifacts: readonly ArtifactType[]
  phantimals: readonly PhantimalType[]
  scrollable?: boolean
}>()
</script>

<template>
  <div v-scroll-chain class="arena-lists panel-min-height" :class="{ 'panel-fill': scrollable }">
    <CharacterSelection v-show="list === 'characters'" :characters is-draggable>
      <template v-if="$slots['phone-settings']" #phone-settings>
        <slot name="phone-settings" />
      </template>
    </CharacterSelection>
    <SeasonalSelection v-show="list === 'seasonal'" :artifacts :phantimals is-draggable />
    <CharmSelection v-show="list === 'charms'" />
    <div v-show="list === 'maps'">
      <slot name="maps" />
    </div>
    <div v-if="$slots.opening" v-show="list === 'opening'">
      <slot name="opening" />
    </div>
  </div>
</template>
