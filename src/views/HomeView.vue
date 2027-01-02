<script setup lang="ts">
import { computed, onMounted, onScopeDispose, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'

import ArenaLists from '@/components/ArenaLists.vue'
import DragDropProvider from '@/components/DragDropProvider.vue'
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
import PageControls from '@/components/ui/PageControls.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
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
import { useOpeningStore } from '@/stores/opening'
import {
  ARENA_TAB,
  arenaListOfTab,
  arenaTab,
  tabOfArenaList,
  type ArenaList,
} from '@/utils/arenaLists'
import { isNarrowBreakpoint } from '@/utils/breakpoints'
import { duelLists, type DuelList } from '@/utils/duelLists'
import { defineLazyComponent } from '@/utils/lazyComponent'
import { getDuelLinkFromUrl, getEncodedStateFromUrl } from '@/utils/linkState'

const OpeningList = defineLazyComponent(() => import('@/components/opening/OpeningList.vue'))
const OpeningSteps = defineLazyComponent(() => import('@/components/opening/OpeningSteps.vue'))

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
// A pre-rendered page knows neither the window, which sizes the board, nor the
// board and view the visitor left, so it holds the board's place empty.
const baked = import.meta.env.SSR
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
const ownTabs = ['rosters', 'honorDuel']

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

// The Opening list plays the formation of both sides. The controls that change the view
// are away there, so the board is in its plain view.
const opening = useOpeningStore()
const openingShown = computed(() => activeTab.value === 'opening')
const openingSeen = ref(false)
// A tile or an artifact tapped under it sends a phone to the list to pick from;
// once that is done, Opening is back.
const openingWaits = ref(false)
watch(
  openingShown,
  (shown) => {
    opening.open = shown
    if (!shown) return
    openingSeen.value = true
    openingWaits.value = false
  },
  { immediate: true },
)
watch([openingShown, openingWaits], ([shown, waits]) => (grids.plainView = shown || waits), {
  immediate: true,
})
onScopeDispose(() => {
  opening.open = false
  grids.plainView = false
})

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

const tabs = computed(() => [
  arenaTab(i18nStore.currentLocale, true),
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
])

// Mobile: the side panel is a pull-up bottom sheet over the grid.
const {
  targetHexId,
  targetArtifactTeam,
  liftedHexId,
  tabRequest,
  clearTargetHex,
  clearTargets,
  clearLiftedHex,
} = useSelectionState()
const sheetExpanded = ref(false)
// The gestures are shared state, so one left pending would still be there on the
// next visit.
onScopeDispose(() => {
  clearTargets()
  clearLiftedHex()
})

// Tapping a grid cell targets it: jump to the picker, open the sheet; placing
// (which clears the target) collapses it so the grid result is visible. The
// Honor Duel board's picker is on its own tab, and any other tab would put the
// Arena board back.
watch(targetHexId, (id) => {
  if (id !== null) {
    openingWaits.value ||= openingShown.value
    activeTab.value = duelShown.value ? 'honorDuel' : 'characters'
    sheetExpanded.value = true
  } else {
    sheetExpanded.value = false
    returnToOpening()
  }
})
watch(targetArtifactTeam, (team) => {
  if (team === null) returnToOpening()
})

const returnToOpening = () => {
  if (!openingWaits.value) return
  activeTab.value = 'opening'
  sheetExpanded.value = false
}

// Mobile: a component (e.g. an on-grid artifact cell) requesting the side panel open
// on a tab or on one of the Arena tab's lists: switch to it and expand the sheet.
watch(tabRequest, (req) => {
  if (!req) return
  // Only an artifact's cell waits for a pick; any other request leaves Opening.
  openingWaits.value =
    (openingWaits.value || openingShown.value) && targetArtifactTeam.value !== null
  activeTab.value = req.tab === 'rosters' ? req.tab : tabOfArenaList(req.tab)
  sheetExpanded.value = true
})

// Lifting a hero (tap-to-move) collapses the sheet so every destination cell on
// the grid stays tappable for the drop.
watch(liftedHexId, (id) => {
  if (id !== null) sheetExpanded.value = false
})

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
  if (duelShown.value) return duelGridInfoView(view)
  // Both speak of the formation as placed, which a later step no longer shows.
  return opening.step ? { ...view, rules: false, targeting: false } : view
})

// A pick in the tab strip. The Arena tab opens on its list.
const handleTabOpen = (tab: string) =>
  handleTabChange(tab === ARENA_TAB ? tabOfArenaList(arenaList.value) : tab)

const handleTabChange = (tab: string) => {
  openingWaits.value = false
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
    openingWaits.value = false
    activeTab.value = isValidTab(newTab) ? newTab : 'characters'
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

// No restored share link: restore the stored board of the tab the page opened
// on. Done on mount so the first client render matches the pre-rendered
// controls. Autosave starts after the restore so the restore isn't what triggers
// a write, and not at all when the game data failed to load: it would write the
// empty board over the stored one.
onMounted(() => {
  if (!gameDataStore.dataLoaded) return
  if (!sharedLinkRestored) {
    const flags = duelShown.value ? boards.openDuel() : boards.openArena()
    if (flags) applyFlags(flags)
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

// A picture of a step says so, or it would look like a formation.
const stepCaption = () => (opening.step ? '.opening-line' : undefined)

const handleCopyImage = () => copyToClipboard({ caption: stepCaption() })

const handleDownload = () => downloadAsImage({ filePrefix: 'team', caption: stepCaption() })
</script>

<template>
  <main class="sheet-page">
    <DragDropProvider>
      <div class="sections-container">
        <div ref="boardPanel" class="page-panel page-panel-primary board-panel">
          <PageControls>
            <!-- The board's map, which the tab row holds in the wide layout. -->
            <PageControlsItem place="top" grow v-slot="{ placed }">
              <template v-if="placed && !mapEditorActive">
                <DuelMapMenu v-if="duelShown" />
                <ArenaMapMenu v-else />
              </template>
            </PageControlsItem>
            <SeasonNotice />
            <div v-if="baked" class="board-room" />
            <GridContainer
              v-else
              :context="activeContext"
              :info
              :show-skills="showSkills && !openingShown"
              :is-map-editor-mode="mapEditorActive"
              :tap-mode="isNarrowBreakpoint(currentBreakpoint)"
            />
            <OpeningSteps v-if="openingShown" />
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
              :disable-team-view="mapEditorActive"
              :hide-team-controls="mapEditorActive"
              :hide-generate="duelShown"
              :opening="openingShown"
              :hide-grid-info="mapEditorActive"
              :show-format-menu="!mapEditorActive && !duelShown"
              @copy-link="handleCopyLink"
              @copy-image="handleCopyImage"
              @download="handleDownload"
            />
          </PageControls>
        </div>

        <!-- Side panel (a pull-up bottom sheet over the grid on mobile). -->
        <BottomSheet v-model:expanded="sheetExpanded" flush over-bar @dismiss="clearTargets">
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
                <template #maps>
                  <MapEditor v-model:enabled="editorEnabled" @arena-selected="handleMapChange" />
                </template>
                <template #opening>
                  <OpeningList v-if="openingSeen" @pick="sheetExpanded = false" />
                </template>
              </ArenaLists>
            </template>
            <template #honorDuel="{ active }">
              <HonorDuelTab v-model:list="duelList" :active="active === 'honorDuel'" />
            </template>
            <template #rosters>
              <RosterPanel />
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
/* The flat board's height on each screen, and the tallest it gets on a phone
   (BREAKPOINT_SIZES in stores/grids.ts), so the controls below it stay put when
   it appears. */
.board-room {
  height: 600px;
}

@media (min-width: 1600px) {
  .board-room {
    height: 660px;
  }
}

@media (max-width: 1219px) {
  .board-room {
    height: 540px;
  }
}

@media (max-width: 768px) {
  .board-room {
    height: 450px;
  }
}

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
    --controls-inset: var(--board-gutter);
    flex: 1;
    padding-bottom: 0;
    padding-left: var(--board-gutter);
    padding-right: var(--board-gutter);
  }
}

/* A phone's board box is wider than the screen, past which it holds only empty
   margin. */
@media (max-width: 480px) {
  .board-panel {
    padding-top: var(--spacing-md);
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
