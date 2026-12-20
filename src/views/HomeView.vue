<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'

import ArenaLists from '@/components/ArenaLists.vue'
import DebugPanel from '@/components/debug/DebugPanel.vue'
import DragDropProvider from '@/components/DragDropProvider.vue'
import ArenaMapButtons from '@/components/grid/ArenaMapButtons.vue'
import ArenaMapMenu from '@/components/grid/ArenaMapMenu.vue'
import GridContainer from '@/components/grid/GridContainer.vue'
import GridControls from '@/components/grid/GridControls.vue'
import SeasonNotice from '@/components/grid/SeasonNotice.vue'
import TeamPowerDock from '@/components/grid/TeamPowerDock.vue'
import TeamPowerPanel from '@/components/grid/TeamPowerPanel.vue'
import DuelHeroCard from '@/components/hd/DuelHeroCard.vue'
import DuelMapMenu from '@/components/hd/DuelMapMenu.vue'
import HonorDuelTab from '@/components/hd/HonorDuelTab.vue'
import MapEditor from '@/components/MapEditor.vue'
import RosterPanel from '@/components/RosterPanel.vue'
import BottomSheet from '@/components/ui/BottomSheet.vue'
import TabView from '@/components/ui/TabView.vue'
import { useArenaBoards } from '@/composables/useArenaBoards'
import { useArenaPick } from '@/composables/useArenaPick'
import { useBoardFit } from '@/composables/useBoardFit'
import { useDisplayFlags } from '@/composables/useDisplayFlags'
import { useGridExport } from '@/composables/useGridExport'
import {
  deriveGridInfoView,
  duelGridInfoView,
  GRID_INFO_NONE,
  useGridInfoPrefs,
} from '@/composables/useGridInfoPrefs'
import { useSelectionState } from '@/composables/useSelectionState'
import { useShareLink } from '@/composables/useShareLink'
import { useToast } from '@/composables/useToast'
import { decodeDuelBoard } from '@/lib/hd/boardLink'
import { HONOR_DUEL_IN_PACK } from '@/lib/hd/pack'
import { SITE_TITLE } from '@/lib/site'
import { encodeGridStateToUrl } from '@/lib/teams/codec'
import { serializeGridState } from '@/lib/teams/gridStateSerializer'
import { useArtifactStore } from '@/stores/artifact'
import { useBoardRestore } from '@/stores/boardRestore'
import { useDuelBoard } from '@/stores/duelBoard'
import { useGameDataStore } from '@/stores/gameData'
import { useGridStore } from '@/stores/grid'
import { useGrids } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'
import {
  ARENA_TAB,
  arenaListOfTab,
  arenaTab,
  tabOfArenaList,
  type ArenaList,
} from '@/utils/arenaLists'
import { isNarrowBreakpoint } from '@/utils/breakpoints'
import { duelLists, type DuelList } from '@/utils/duelLists'
import { getDuelLinkFromUrl, getEncodedStateFromUrl } from '@/utils/linkState'

// The pre-render's head writer escapes a title read from index.html a second
// time, and the client keeps the previous page's title when this page sets none.
useHead({ title: SITE_TITLE })

const gridStore = useGridStore()
const grids = useGrids()
// The Arena is the single-board case. Start from a clean single board and default
// display globals so it never inherits state left in the shared store by /share
// or the Teams page; the saved arena (or a ?g= link) is applied on top below.
grids.setGridCount(1)
grids.hexSizeMode = 'breakpoint'
grids.teamView = false
grids.inverted = false
grids.perspective = false
const activeContext = computed(() => grids.active!)
const gameDataStore = useGameDataStore()
const i18nStore = useI18nStore()
const boardRestore = useBoardRestore()
const artifactStore = useArtifactStore()
const { success, error } = useToast()
const router = useRouter()
const route = useRoute()
const { copyToClipboard, downloadAsImage } = useGridExport()
const shareLink = useShareLink()

// Tab state management. The `?tab=` value names a tab of the side panel, or
// one of the Arena tab's lists by a value of its own.
const ownTabs = ['rosters', 'honorDuel', 'debug']

// The `?tab=skills` query param resolves to the dedicated /skills route.
if (route.query.tab === 'skills') {
  router.replace('/skills')
}

const isValidTab = (tab: unknown): tab is string =>
  arenaListOfTab(tab) !== undefined ||
  (ownTabs.includes(tab as string) && (tab !== 'honorDuel' || HONOR_DUEL_IN_PACK))

const getInitialTab = (): string => {
  const tabParam = route.query.tab
  return isValidTab(tabParam) ? tabParam : 'characters'
}

const activeTab = ref(getInitialTab())

// The Arena tab's open list, kept while another tab is open so the tab comes
// back on it.
const arenaList = ref<ArenaList>(arenaListOfTab(activeTab.value) ?? 'characters')
watch(activeTab, (tab) => {
  arenaList.value = arenaListOfTab(tab) ?? arenaList.value
})
const duelList = ref<DuelList>('units')

// What the tab strip shows: the open tab, and the list on show in each tab
// that has lists (its secondary tabs). A change of the Arena tab's list is a
// change of `?tab=`.
const openTab = computed(() => (arenaListOfTab(activeTab.value) ? ARENA_TAB : activeTab.value))
const openLists = computed({
  get: () => ({ [ARENA_TAB]: arenaList.value, honorDuel: duelList.value }),
  set: (lists) => {
    duelList.value = lists.honorDuel
    if (lists[ARENA_TAB] !== arenaList.value) handleTabChange(tabOfArenaList(lists[ARENA_TAB]))
  },
})

// Side panel tabs. Debug has no entry point on the page: `?tab=debug` opens it,
// and its tab is in the strip only while it is open.
const tabs = computed(() => [
  arenaTab(i18nStore.currentLocale),
  { key: 'rosters', label: i18nStore.t('app.rosters') },
  ...(HONOR_DUEL_IN_PACK
    ? [
        {
          key: 'honorDuel',
          label: i18nStore.t('app.honor-duel'),
          secondary: duelLists(i18nStore.currentLocale),
        },
      ]
    : []),
  ...(activeTab.value === 'debug' ? [{ key: 'debug', label: i18nStore.t('app.debug') }] : []),
])

// Mobile: the side panel is a pull-up bottom sheet over the grid.
const { targetHexId, liftedHexId, tabRequest, clearTargetHex, clearTargets, clearLiftedHex } =
  useSelectionState()
const sheetExpanded = ref(false)

// Tapping a grid cell targets it: jump to the picker, open the sheet; placing
// (which clears the target) collapses it so the grid result is visible. The
// Honor Duel board's picker is on its own tab, and any other tab would put the
// Arena board back.
watch(targetHexId, (id) => {
  if (id !== null) {
    activeTab.value = duelShown.value ? 'honorDuel' : 'characters'
    sheetExpanded.value = true
  } else {
    sheetExpanded.value = false
  }
})

// Mobile: a component (e.g. an on-grid artifact cell) requesting the side panel open
// on a tab or on one of the Arena tab's lists: switch to it and expand the sheet.
watch(tabRequest, (req) => {
  if (!req) return
  activeTab.value = req.tab === 'rosters' ? req.tab : tabOfArenaList(req.tab)
  sheetExpanded.value = true
})

// Lifting a hero (tap-to-move) collapses the sheet so every destination cell on
// the grid stays tappable for the drop.
watch(liftedHexId, (id) => {
  if (id !== null) sheetExpanded.value = false
})

// Debug visualization is active iff the user is on the Debug tab. Derived rather
// than its own ref so tab is the single source of truth (browser refresh on the
// Debug tab keeps debug on, switching away turns it off).
const showDebug = computed(() => activeTab.value === 'debug')

const { showSkills, showPerspective, currentBreakpoint, toFlags, applyFlags } = useDisplayFlags()

// The Honor Duel tab works on the Honor Duel board, every other tab on the
// Arena board.
const boards = useArenaBoards(toFlags)
const duelBoard = useDuelBoard()
const duelShown = computed(() => boards.kind.value === 'honorDuel')
watch(activeTab, (tab) => boards.show(tab === 'honorDuel' ? 'honorDuel' : 'arena'))

const boardPanel = ref<HTMLElement>()
useBoardFit(boardPanel)

const { prefs: gridInfoPrefs } = useGridInfoPrefs()

// Opt-in tile painting, off by default: a click with the maps list open then places a
// character as with any other list, and only turning this on makes clicks paint the
// selected tile. The editor lives only in the maps list, so painting is gated on both.
const editorEnabled = ref(false)
const mapEditorActive = computed(() => activeTab.value === 'mapEditor' && editorEnabled.value)

// Tile painting is incompatible with team view; force it off when the editor
// turns on (not when the maps list opens, so placing characters there keeps it). Grid
// info is suppressed view-level through `info` instead, never written back to
// the pref; the buff tiles' marks stay, since the editor paints them.
watch(mapEditorActive, (active) => {
  if (active) gridStore.teamView = false
})

const info = computed(() => {
  if (mapEditorActive.value) return { ...GRID_INFO_NONE, buffTiles: true }
  const view = deriveGridInfoView(gridInfoPrefs)
  return duelShown.value ? duelGridInfoView(view) : view
})

// Debug shows the full grid, so team view (which crops to ally tiles) doesn't apply.
const resetForDebug = () => {
  gridStore.teamView = false
}

const applyTabResets = (tab: string) => {
  if (tab === 'debug') resetForDebug()
}

// A pick in the tab strip. The Arena tab opens on its list.
const handleTabOpen = (tab: string) =>
  handleTabChange(tab === ARENA_TAB ? tabOfArenaList(arenaList.value) : tab)

const handleTabChange = (tab: string) => {
  activeTab.value = tab

  // Push so each tab switch is a history entry, so back/forward navigates tabs.
  // A link stays in the address only under its own board's tabs: a reload
  // under the other board's tab would open the link's board there.
  const { g, hd, ...query } = route.query
  router.push({
    query: {
      ...query,
      ...(tab === 'honorDuel' ? { hd } : { g }),
      tab,
    },
  })

  applyTabResets(tab)
}

const arenaPick = useArenaPick()

const handleMapChange = (mapKey: string) => {
  gridStore.moveToMap(mapKey)
  arenaPick.drop()
  // A tile tapped before may be another side's on the new map, or hold a unit.
  clearTargetHex()
  // As placing a hero does, so the board shows on its new map.
  sheetExpanded.value = false
}

// A board moved off the map picked, by a saved team loaded on another map, is
// a plain map again.
watch(
  () => grids.arenaPick !== null && grids.active?.currentMap !== grids.arenaPick.map,
  (left) => {
    if (left) arenaPick.drop()
  },
)

// Browser back/forward (and the push above) change the query; mirror it onto the
// active tab. Landing back on a bare `/` (no `?tab=`) restores the default.
watch(
  () => route.query.tab,
  (newTab) => {
    const tab = isValidTab(newTab) ? newTab : 'characters'
    activeTab.value = tab
    applyTabResets(tab)
  },
)

// Initialize data immediately (synchronous)
gameDataStore.initializeData()

// A link takes priority and is applied in setup (before paint, matching the
// existing share behavior); the autosave on mount then overwrites its board's
// stored value with it. An ?hd= link opens the Honor Duel tab on its board, a
// ?g= link the Arena board. A link that fails to decode is treated as absent,
// so the stored board still loads and the autosave can't wipe it with the
// empty board; so is an ?hd= link on a build without the tab.
const duelLink = gameDataStore.dataLoaded && HONOR_DUEL_IN_PACK ? getDuelLinkFromUrl() : null
const sharedLink = gameDataStore.dataLoaded && !duelLink ? getEncodedStateFromUrl() : null
let sharedLinkRestored = false
if (duelLink) {
  if (decodeDuelBoard(duelLink)) {
    sharedLinkRestored = true
    activeTab.value = 'honorDuel'
    // The address names the tab too, so going back to it opens the same board.
    if (route.query.tab !== 'honorDuel') {
      router.replace({ query: { ...route.query, tab: 'honorDuel' } })
    }
    const flags = boards.openDuel(duelLink)
    if (flags) applyFlags(flags)
    success(i18nStore.t('app.grid-loaded'))
  } else {
    error(i18nStore.t('app.invalid-url'))
  }
} else if (sharedLink) {
  const result = boardRestore.restoreFromEncodedState(sharedLink)
  if (result.success && result.displayFlags) {
    sharedLinkRestored = true
    // The link's board is the Arena's, whichever tab the address names.
    if (activeTab.value === 'honorDuel') {
      activeTab.value = 'characters'
      router.replace({ query: { ...route.query, tab: 'characters' } })
    }
    arenaPick.drop()
    applyFlags(result.displayFlags)
    // The restore replaced the board; drop any stale mobile tap/lift selection.
    clearTargetHex()
    clearLiftedHex()
    success(i18nStore.t('app.grid-loaded'))
  } else {
    error(i18nStore.t('app.invalid-url'))
  }
}
// The page opened on the Honor Duel tab: its board, empty until the stored one
// is read on mount.
if (!sharedLinkRestored && activeTab.value === 'honorDuel') duelBoard.open(null)

// The initial tab comes straight from ?tab= without passing through handleTabChange,
// so enforce its display resets here, after a restore, which can introduce the
// conflicting flags (e.g. team view in a share link while ?tab=debug).
applyTabResets(activeTab.value)

// No restored share link: restore the stored board of the tab the page opened
// on. Done on mount because localStorage is unavailable during SSG, so the first
// client render matches the pre-rendered empty grid. Autosave starts after the
// restore so the restore isn't what triggers a write.
onMounted(() => {
  if (!sharedLinkRestored && gameDataStore.dataLoaded) {
    const flags = duelShown.value ? boards.openDuel() : boards.openArena()
    if (flags) {
      applyFlags(flags)
      applyTabResets(activeTab.value)
    }
  }
  boards.startAutosave()
})

// Action button handlers

const handleCopyLink = () => {
  if (duelShown.value) return shareLink(duelBoard.snapshot(toFlags()), 'hd')
  // Serialize the board exactly as it appears, then copy + open the read-only share.
  const encodedState = encodeGridStateToUrl(
    serializeGridState(
      gridStore.getAllTiles,
      artifactStore.allyArtifactId,
      artifactStore.enemyArtifactId,
      toFlags(),
      activeContext.value.getAttrs,
      activeContext.value.buffs,
    ),
  )
  return shareLink(encodedState)
}

const handleCopyImage = () => copyToClipboard()

const handleDownload = () => downloadAsImage({ filePrefix: 'team' })
</script>

<template>
  <main class="sheet-page">
    <DragDropProvider>
      <div class="sections-container">
        <div ref="boardPanel" class="page-panel page-panel-primary board-panel">
          <SeasonNotice />
          <GridContainer
            :context="activeContext"
            :info
            :show-debug
            :show-skills
            :is-map-editor-mode="mapEditorActive"
            :tap-mode="isNarrowBreakpoint(currentBreakpoint)"
          />
          <template v-if="info.heroCard">
            <DuelHeroCard v-if="duelShown" :context="activeContext" />
            <TeamPowerPanel v-else :context="activeContext" :show-upgrades="info.upgrades" />
            <TeamPowerDock :context="activeContext" :show-upgrades="info.upgrades" />
          </template>
          <GridControls
            generator-from="arena"
            v-model:show-perspective="showPerspective"
            v-model:show-skills="showSkills"
            v-model:team-view="gridStore.teamView"
            :disable-team-view="mapEditorActive || activeTab === 'debug'"
            :hide-team-controls="mapEditorActive || activeTab === 'debug'"
            :hide-generate="duelShown"
            :hide-grid-info="mapEditorActive"
            :show-format-menu="!mapEditorActive && activeTab !== 'debug' && !duelShown"
            @copy-link="handleCopyLink"
            @copy-image="handleCopyImage"
            @download="handleDownload"
          />
        </div>

        <!-- Side panel (a pull-up bottom sheet over the grid on mobile). -->
        <BottomSheet v-model:expanded="sheetExpanded" flush @dismiss="clearTargets">
          <TabView
            v-model:secondary="openLists"
            :tabs
            :model-value="openTab"
            fill
            eager
            @update:model-value="handleTabOpen"
          >
            <template #arena>
              <ArenaLists
                :list="arenaList"
                :characters="gameDataStore.characters"
                :artifacts="gameDataStore.artifacts"
                :phantimals="gameDataStore.phantimals"
              >
                <template #above-icons>
                  <ArenaMapButtons />
                </template>
                <template #maps>
                  <MapEditor v-model:enabled="editorEnabled" @arena-selected="handleMapChange" />
                </template>
              </ArenaLists>
            </template>
            <template #honorDuel="{ active }">
              <HonorDuelTab v-model:list="duelList" :active="active === 'honorDuel'" />
            </template>
            <template #rosters>
              <RosterPanel />
            </template>
            <template #debug>
              <DebugPanel />
            </template>
            <template #actions>
              <DuelMapMenu v-if="duelShown" />
              <ArenaMapMenu v-else />
            </template>
          </TabView>
        </BottomSheet>
      </div>
    </DragDropProvider>
  </main>
</template>

<style scoped>
.sections-container {
  display: flex;
  flex-direction: column;
  gap: var(--stack-gap);
  width: 100%;
}

.board-panel {
  --board-panel-pad: 2em;
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: var(--board-panel-pad);
}

@media (max-width: 768px) {
  main {
    padding-bottom: 0;
  }

  .sections-container {
    flex: 1;
  }

  .board-panel {
    flex: 1;
    padding-left: var(--board-gutter);
    padding-right: var(--board-gutter);
  }
}

/* A phone's board box is wider than the screen, past which it holds only empty
   margin. */
@media (max-width: 480px) {
  .board-panel {
    padding-top: var(--board-gutter);
    overflow-x: clip;
  }
}

/* This breakpoint must stay in sync with `.panel-fill` in base.css (the tab
   panels' flex-fill and internal scroll) and BottomSheet's desktop rail, which
   switch on the same condition. */
@media (min-width: 1220px) {
  .sections-container {
    flex-direction: row;
    align-items: flex-start;
  }

  .board-panel {
    flex: 0 0 660px;
    width: 660px;
  }
}

@media (min-width: 1600px) {
  .board-panel {
    flex-basis: 720px;
    width: 720px;
  }
}
</style>
