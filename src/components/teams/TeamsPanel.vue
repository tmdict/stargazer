<script setup lang="ts">
/* The Teams side panel: a separate card on desktop, a pull-up sheet over the
   grids on mobile. The Arena tab's lists act on the active board; rosters
   manages the hero pools the picker draws from, and saved teams (the default
   tab) manages the library. The mobile tap flow drives the sheet, so the
   selection watches + sheet state live here alongside the BottomSheet they
   control: a targeted cell opens it on the heroes list, an on-grid artifact
   opens it on the seasonal list and a board's map chip on the maps list;
   lifting a hero, picking a map or loading a saved team collapses it so the
   boards show. */

import { computed, ref, watch } from 'vue'

import ArenaLists from '@/components/ArenaLists.vue'
import ArenaPreviewGrid from '@/components/grid/ArenaPreviewGrid.vue'
import RosterPanel from '@/components/RosterPanel.vue'
import SavedTeamsList from '@/components/teams/SavedTeamsList.vue'
import BottomSheet from '@/components/ui/BottomSheet.vue'
import TabView from '@/components/ui/TabView.vue'
import { useSelectionState } from '@/composables/useSelectionState'
import type { TeamModeKey } from '@/lib/teams/modes'
import type { SavedTeam } from '@/lib/teams/savedTeam'
import type { ArtifactType } from '@/lib/types/artifact'
import type { CharacterType } from '@/lib/types/character'
import type { PhantimalType } from '@/lib/types/phantimal'
import { useGridStore } from '@/stores/grid'
import { useI18nStore } from '@/stores/i18n'
import { useTeamLibrary } from '@/stores/teamLibrary'
import { ARENA_TAB, arenaTab, type ArenaList } from '@/utils/arenaLists'

defineProps<{
  characters: readonly CharacterType[]
  artifacts: readonly ArtifactType[]
  phantimals: readonly PhantimalType[]
  // The saved team the boards were loaded from (badges its card in the list).
  loadedTeamId: string | null
  // The mode on show while its boards hold unsaved work.
  unsavedMode: TeamModeKey | null
}>()

const emit = defineEmits<{ loadTeam: [team: SavedTeam] }>()

const i18n = useI18nStore()
const gridStore = useGridStore()
const library = useTeamLibrary()
const { targetHexId, tabRequest, liftedHexId, clearTargetHex, clearTargets } = useSelectionState()

const activeTab = ref('saved')
// The list on show in the Arena tab (the tab strip's secondary tabs).
const openLists = ref<{ [ARENA_TAB]: ArenaList }>({ [ARENA_TAB]: 'characters' })
const tabs = computed(() => [
  arenaTab(i18n.currentLocale),
  { key: 'rosters', label: i18n.t('app.rosters') },
  {
    key: 'saved',
    label: i18n.t('app.saved-teams'),
    shortLabel: i18n.t('app.saved'),
    badge: library.count > 0 ? library.count : undefined,
  },
])

const sheetExpanded = ref(false)

// Loading a team collapses the sheet so the loaded boards are visible (same
// pattern as placing a character).
const handleLoadTeam = (team: SavedTeam) => {
  sheetExpanded.value = false
  emit('loadTeam', team)
}

// Opens a tab by name, or the Arena tab on the list of that name.
const open = (name: ArenaList | 'rosters') => {
  if (name !== 'rosters') openLists.value = { [ARENA_TAB]: name }
  activeTab.value = name === 'rosters' ? name : ARENA_TAB
}

// Tapping a cell targets it: open the sheet on the heroes list; placing clears
// the target and collapses it so the board result shows. An on-grid artifact tap
// requests the seasonal list; lifting a hero collapses the sheet to free the board.
watch(targetHexId, (id) => {
  if (id !== null) {
    open('characters')
    sheetExpanded.value = true
  } else {
    sheetExpanded.value = false
  }
})
watch(tabRequest, (req) => {
  if (!req) return
  open(req.tab)
  sheetExpanded.value = true
})
watch(liftedHexId, (id) => {
  if (id !== null) sheetExpanded.value = false
})

// Preset selection retargets the active board's map.
const handleArenaSelected = (mapKey: string) => {
  gridStore.moveToMap(mapKey)
  // A tile tapped before may be another side's on the new map, or hold a unit.
  clearTargetHex()
  // As placing a hero does, so the board shows on its new map.
  sheetExpanded.value = false
}
</script>

<template>
  <BottomSheet
    v-model:expanded="sheetExpanded"
    :desktop-rail="false"
    flush
    over-bar
    @dismiss="clearTargets"
  >
    <TabView v-model="activeTab" v-model:secondary="openLists" :tabs fill eager>
      <template #arena>
        <ArenaLists
          :list="openLists[ARENA_TAB]"
          :characters
          :artifacts
          :phantimals
          :scrollable="false"
        >
          <template #maps>
            <div class="maps-list">
              <ArenaPreviewGrid @arena-selected="handleArenaSelected" />
            </div>
          </template>
        </ArenaLists>
      </template>
      <template #rosters>
        <RosterPanel :scrollable="false" />
      </template>
      <template #saved>
        <SavedTeamsList :loaded-team-id :unsaved-mode @load="handleLoadTeam" />
      </template>
    </TabView>
  </BottomSheet>
</template>

<style scoped>
.maps-list {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-lg);
}

@media (max-width: 768px) {
  .maps-list {
    padding: 0 var(--panel-inset);
  }
}
</style>
