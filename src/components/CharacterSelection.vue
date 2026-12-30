<script setup lang="ts">
import { computed } from 'vue'

import CharacterFilterStrip from './CharacterFilterStrip.vue'
import CharacterGrid from './CharacterGrid.vue'
import CharacterIcon from './CharacterIcon.vue'
import RosterMenu from './RosterMenu.vue'
import PageControls from '@/components/ui/PageControls.vue'
import UpgradePill from '@/components/ui/UpgradePill.vue'
import { useCharacterFilters } from '@/composables/useCharacterFilters'
import { usePickerPlacement } from '@/composables/usePickerPlacement'
import { useSelectionState } from '@/composables/useSelectionState'
import { ATTR_PARAGON, ATTR_REFINEMENT } from '@/lib/characters/attributes'
import { isCharacterOnTeam, synergySlotFree } from '@/lib/characters/character'
import type { CharacterType } from '@/lib/types/character'
import { useGrids } from '@/stores/grids'
import { useRosters } from '@/stores/rosters'

const { characters, isDraggable } = defineProps<{
  characters: readonly CharacterType[]
  isDraggable?: boolean
}>()

const { requestTab } = useSelectionState()
const { targetTile, placedTeam, placeOnTarget, placeOnFirstSide } = usePickerPlacement()
const grids = useGrids()
const rosters = useRosters()

const {
  factionFilter,
  classFilter,
  mechanicFilter,
  mechanicPool,
  filteredCharacters,
  energyPicked,
} = useCharacterFilters(computed(() => characters.filter(rosters.isPickable)))

// While Syn is armed and the placed hero's own team still has a free assist
// slot, the next click places the duplicate, so the grey-out lifts to match.
const synergyCopyAvailable = (characterId: number): boolean => {
  const ctx = grids.active
  if (!grids.synergy || !ctx) return false
  const team = placedTeam(characterId)
  return (
    team !== null &&
    isCharacterOnTeam(ctx.grid, characterId, team) &&
    synergySlotFree(ctx.grid, team)
  )
}

// A targeted tile only places, so there a hero dims for that tile's side alone.
const isDimmed = (character: CharacterType): boolean => {
  const tile = targetTile.value
  if (tile) return grids.resolvePick(tile.ctx, character.id, tile.team, tile.hexId) === null
  return (
    !character.placeholder &&
    placedTeam(character.id) !== null &&
    !synergyCopyAvailable(character.id)
  )
}

const handleCharacterClick = (character: CharacterType) => {
  if (placeOnTarget(character.id)) return
  // Placeholders skip the remove-toggle: every click adds another copy.
  if (!character.placeholder) {
    const placed = placedTeam(character.id)
    if (placed !== null) {
      // The lifted grey-out promises the duplicate; otherwise the click is the
      // remove-toggle.
      if (synergyCopyAvailable(character.id)) grids.placeOnActive(character.id, placed)
      else grids.removeFromAnyBoard(character.id, placed)
      return
    }
  }
  placeOnFirstSide(character.id)
}
</script>

<template>
  <div class="character-selection">
    <PageControls>
      <CharacterFilterStrip
        v-model:faction-filter="factionFilter"
        v-model:class-filter="classFilter"
        v-model:mechanic-filter="mechanicFilter"
        :characters
        :mechanic-pool
        search
      >
        <template #menus>
          <RosterMenu manage large @manage="requestTab('rosters')" />
        </template>
        <template v-if="$slots['phone-settings']" #phone-settings>
          <slot name="phone-settings" />
        </template>
      </CharacterFilterStrip>

      <CharacterGrid>
        <CharacterIcon
          v-for="character in filteredCharacters"
          :key="character.id"
          :character
          :is-draggable
          :dimmed="isDimmed(character)"
          :pressed="!character.placeholder && placedTeam(character.id) !== null"
          :show-energy="energyPicked"
          inspectable
          show-outfit
          @character-click="handleCharacterClick"
        >
          <!-- Placeholders have no levels; their pill is reserved to keep the grid even. -->
          <template v-if="rosters.active" #badge>
            <UpgradePill
              :reserved="!rosters.levelsFor(character.id)"
              :paragon="rosters.levelsFor(character.id)?.[ATTR_PARAGON] ?? 0"
              :refinement="rosters.levelsFor(character.id)?.[ATTR_REFINEMENT] ?? 0"
            />
          </template>
        </CharacterIcon>
      </CharacterGrid>
    </PageControls>
  </div>
</template>

<style scoped>
.character-selection {
  display: flex;
  flex-direction: column;
  gap: var(--picker-row-gap);
}
</style>
