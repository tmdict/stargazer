<script setup lang="ts">
/* The Teams page orchestrator: owns the outer tab state and
   the boards. The grid tab is mode-driven: a TEAM_MODES entry selects the board
   count + default maps, and useTeamsRestore is the only initiator of board-count
   changes (per-mode persistence slots, the pause/flush/rebuild/restore/resume
   switch sequence, and ?g= ingress routing all live there). onScopeDispose resets
   to the Arena's one board on leave (synchronously, so an HMR reload can't clobber
   it). Renders one TabView (Teams / Image Stitcher, with a link to the team
   generator between them) inside a card, plus the side panel as a separate
   sibling card shown for the grid tab. A phone shows no tabs: its Image Stitcher
   is a window opened from the "more" menu (ImageStitcherButton). */

import { computed, nextTick, onScopeDispose, ref, watch } from 'vue'

import DragDropProvider from '@/components/DragDropProvider.vue'
import SeasonNotice from '@/components/grid/SeasonNotice.vue'
import ImageStitcher from '@/components/teams/ImageStitcher.vue'
import TeamsBoards from '@/components/teams/TeamsBoards.vue'
import TeamsPanel from '@/components/teams/TeamsPanel.vue'
import TabView from '@/components/ui/TabView.vue'
import { useDisplayFlags } from '@/composables/useDisplayFlags'
import { takeGeneratedSide } from '@/composables/useGeneratedSide'
import { useGridExport } from '@/composables/useGridExport'
import { deriveGridInfoView, useGridInfoPrefs } from '@/composables/useGridInfoPrefs'
import { loadTeamsDisplayPrefs, saveTeamsDisplayPrefs } from '@/composables/useGridPersistence'
import { useGridSwap } from '@/composables/useGridSwap'
import { useSelectionState } from '@/composables/useSelectionState'
import { useShareLink } from '@/composables/useShareLink'
import { useTeamLibraryFeedback } from '@/composables/useTeamLibraryFeedback'
import { useTeamsRestore } from '@/composables/useTeamsRestore'
import { useToast } from '@/composables/useToast'
import { SL_GENERATOR_PATH } from '@/lib/guide'
import { nextAutoName, suffixedName, uniqueName } from '@/lib/names'
import { CURRENT_SEASON } from '@/lib/seasonal'
import { OTHER_VERSION } from '@/lib/sync/merge'
import { decodeTeamData, encodeMultiGridStateToLinkUrl } from '@/lib/teams/codec'
import { packDisplayFlags } from '@/lib/teams/gridStateSerializer'
import {
  DEFAULT_VARIANT,
  MAX_SAVED_TEAMS,
  resolveTeamMode,
  TEAM_MODES,
  TEAM_VARIANTS,
  type TeamModeKey,
} from '@/lib/teams/modes'
import {
  canonicalTeamData,
  holdsUnsavedWork,
  onNewerVersion,
  type SavedTeam,
} from '@/lib/teams/savedTeam'
import type { TeamImportPlan } from '@/lib/teams/teamImport'
import { useGameDataStore } from '@/stores/gameData'
import { useGrids } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'
import { useTeamLibrary } from '@/stores/teamLibrary'
import { boardsPerRow } from '@/utils/boardsRowFit'
import { isNarrowBreakpoint } from '@/utils/breakpoints'
import { setupTeamsContentMeta } from '@/utils/contentMeta'
import { getEncodedStateFromUrl } from '@/utils/linkState'

const grids = useGrids()
const gameDataStore = useGameDataStore()
const i18n = useI18nStore()
const { copyToClipboard, downloadAsImage } = useGridExport()
const { success, error, show } = useToast()
const { report } = useTeamLibraryFeedback()
const { clearTargets, clearLiftedHex } = useSelectionState()
const { cancel: cancelSwap } = useGridSwap()
const shareLink = useShareLink()

gameDataStore.initializeData()

setupTeamsContentMeta(computed(() => i18n.currentLocale))

const activeTab = ref('teams')
const tabs = computed(() => [
  { key: 'teams', label: i18n.t('app.teams') },
  { key: 'generator', label: i18n.t('app.sl-title-short'), to: SL_GENERATOR_PATH },
  { key: 'imageStitcher', label: i18n.t('app.image-stitcher') },
])
const isGridTab = computed(() => activeTab.value === 'teams')

// Display flags drive every board (global controls); the share link serializes them.
const wrapBoards = ref(true)
const { showSkills, showPerspective, currentBreakpoint, toFlags, applyFlags } = useDisplayFlags({
  wrap: wrapBoards,
})

const { prefs: gridInfoPrefs } = useGridInfoPrefs()
const info = computed(() => deriveGridInfoView(gridInfoPrefs))

// At sheet widths boards place through the cell-tap flow; wider, cells use the
// on-grid popup.
const isSheet = computed(() => isNarrowBreakpoint(currentBreakpoint.value))
// A window narrowed with the Image Stitcher's tab open has no tabs to leave it by.
watch(isSheet, (sheet) => sheet && (activeTab.value = 'teams'))

// Display globals on the grids store are page state; start clean so a first
// visit with no stored prefs doesn't inherit them from another page.
grids.teamView = false
grids.inverted = false
grids.perspective = false

// Display toggles are device-level preferences shared by every team mode (board
// content stays per-mode; slot restores never touch them). Restore them before
// the boards so the restore renders under the user's toggles, then mirror every
// change. A ?g= link's flags apply during initialize and get committed as the
// new prefs by the same watcher (adopting the sharer's view is the point of a
// link).
const storedPrefs = loadTeamsDisplayPrefs()
if (storedPrefs) applyFlags(storedPrefs)
watch(toFlags, saveTeamsDisplayPrefs)

const teamLibrary = useTeamLibrary()
const teamsRestore = useTeamsRestore({
  getFlags: toFlags,
  applyFlags,
  // Stale provenance (deleted teams, restored backups) self-heals to null.
  resolveSourceId: (id) => teamLibrary.get(id)?.id ?? null,
})
const { activeMode, variant } = teamsRestore

const canWrap = computed(() => !isSheet.value && TEAM_MODES[activeMode.value].canWrap)

// A type switch moves heroes off the tiles their new maps lack, so it confirms
// whenever a board holds anything.
const boardsHaveContent = computed(() => grids.boardsHaveContent())

// The Save button's target and the unsaved-changes indicator. Both sides of
// the dirty compare are content keys (canonical, viewer state stripped, and
// season-blind for seasonal-free teams), so board clicks, display toggles,
// and a season flip over an unchanged team never read as edits.
const sourceTeam = computed(() => teamLibrary.get(teamsRestore.sourceId.value))
const canonicalActive = computed(() => canonicalTeamData(teamsRestore.snapshot()))
const unsaved = computed(
  () => canonicalActive.value !== null && holdsUnsavedWork(canonicalActive.value, sourceTeam.value),
)
const dirty = computed(() => sourceTeam.value !== undefined && unsaved.value)
// A match import names the boards it filled, and boards that left their saved
// team keep its name; the name is offered by Save as New until the boards are
// saved, replaced, or loaded. Otherwise boards on a named type are offered the
// season and type ("S7 SL", then "S7 SL - 2"), the way most people already
// name them; anything else gets "Team N".
const pendingName = ref<string | null>(null)

// A saved team can change under the boards it was loaded onto, when a Drive
// sync or another tab brings a newer version, or give way to the same team
// under another id.
watch(sourceTeam, (next, previous) => {
  const live = canonicalActive.value
  // Boards that took another team have changed `sourceId` themselves.
  if (!next || previous?.id !== teamsRestore.sourceId.value) return
  if (live === null || !gameDataStore.dataLoaded) return
  const step = onNewerVersion(live, previous, next)
  if (step === 'follow') {
    teamsRestore.applyTeamData(next.mode, next.data, next.id)
  } else if (step === 'leave') {
    teamsRestore.sourceId.value = null
    pendingName.value = suffixedName(previous.name, OTHER_VERSION)
  } else {
    teamsRestore.sourceId.value = next.id
  }
})

const suggestedName = computed(() => {
  if (pendingName.value !== null) return pendingName.value
  const names = teamLibrary.teams.map((team) => team.name)
  const match = variant.value
  if (match === null || match === DEFAULT_VARIANT) return nextAutoName(names, 'Team')
  return uniqueName(names, `S${CURRENT_SEASON} ${i18n.t(TEAM_VARIANTS[match].labelKey)}`)
})

const handleSave = () => {
  const canonical = canonicalActive.value
  const source = sourceTeam.value
  if (!canonical || !source) return
  // Another tab can have deleted the record since the button was drawn.
  if (!teamLibrary.update(source.id, canonical)) {
    error(i18n.t('app.team-missing'))
    return
  }
  report(i18n.t('app.team-saved', { name: source.name }))
}

const handleSaveAsNew = (name: string) => {
  const canonical = canonicalActive.value
  if (!canonical) return
  const team = teamLibrary.saveAsNew(activeMode.value, canonical, name)
  if (!team) {
    error(i18n.t('app.teams-limit', { max: MAX_SAVED_TEAMS }))
    return
  }
  teamsRestore.sourceId.value = team.id
  pendingName.value = null
  report(i18n.t('app.team-saved', { name: team.name }))
}

const handleNewTeam = () => {
  teamsRestore.newTeam()
  pendingName.value = null
}

// The pending name belongs to the boards an import filled, not to the slot of
// another mode.
const handleSwitchMode = (mode: TeamModeKey) => {
  teamsRestore.switchMode(mode)
  pendingName.value = null
}

const handleRename = (name: string) => {
  const source = sourceTeam.value
  if (!source) return
  teamLibrary.rename(source.id, name)
  report()
}

const handleLoadTeam = (team: SavedTeam) => {
  if (!gameDataStore.dataLoaded) return
  const applied = teamsRestore.applyTeamData(team.mode, team.data, team.id)
  pendingName.value = null
  if (applied) success(i18n.t('app.team-loaded'))
  else error(i18n.t('app.team-load-failed'))
}

// The previous team is never merged into or overwritten; the modal confirms
// first when it has content. The save waits a tick so the reconcile watcher
// has placed the phantimals; a full library leaves the boards as an unsaved
// team that still offers the name.
const handleImportMatch = async (plan: TeamImportPlan, name: string) => {
  if (!gameDataStore.dataLoaded) return
  teamsRestore.newTeam()
  const { placed, skipped } = grids.applyLineups(plan)
  const maps = plan.boards.flatMap((board, i) => (board === null ? [] : [i + 1])).join(', ')
  await nextTick()
  const canonical = canonicalActive.value
  const team = canonical ? teamLibrary.saveAsNew(activeMode.value, canonical, name) : null
  if (!team) {
    pendingName.value = name
    success(i18n.t('app.import-applied', { maps, heroes: placed }))
    error(i18n.t('app.teams-limit', { max: MAX_SAVED_TEAMS }))
  } else {
    teamsRestore.sourceId.value = team.id
    pendingName.value = null
    report(i18n.t('app.import-saved', { name: team.name, maps, heroes: placed }))
  }
  if (skipped > 0) show(i18n.t('app.import-skipped', { count: skipped }), 'info')
}

// A ?g= link (mode-routed, shape-normalized) overwrites that mode's saved boards;
// otherwise the last-used mode and its boards are restored. Then every later
// change mirrors to the mode's slot. A link that fails to decode is treated as
// absent (falling back to the saved boards), so autosave can't wipe them.
if (gameDataStore.dataLoaded) {
  const { linkLoaded, linkFailed } = teamsRestore.initialize(getEncodedStateFromUrl())
  if (linkLoaded) success(i18n.t('app.grid-loaded'))
  else if (linkFailed) error(i18n.t('app.invalid-url'))
  // The generator page's Open in Teams opens its set as a new team, so Save
  // can never overwrite the saved team the boards held.
  const generated = takeGeneratedSide()
  const decoded = generated ? decodeTeamData(generated) : null
  if (generated) {
    if (decoded && teamsRestore.applyTeamData(resolveTeamMode(decoded), generated, null)) {
      success(i18n.t('app.team-loaded'))
    } else {
      error(i18n.t('app.team-load-failed'))
    }
  }
} else {
  // Data failed to load: show the default mode's empty boards, no persistence.
  teamsRestore.buildDefaults()
}

// Reset to the Arena's single board on leave. onScopeDispose runs synchronously on
// unmount (before any re-mounted instance's setup), so an HMR reload can't leave the
// count clobbered the way a deferred onUnmounted would.
onScopeDispose(() => {
  grids.setGridCount(1)
  clearTargets()
  clearLiftedHex()
  cancelSwap() // drop any in-flight swap + its document listeners on leave
})

// Capture all boards as one image, in the same rows on every screen: with Wrap
// on they split even where the window fits them all in one.
const boardCapture = () => ({
  target: '.boards-track',
  boardsPerRow: boardsPerRow(grids.contexts.length, wrapBoards.value),
  filePrefix: 'teams',
})
const handleCopyImage = () => copyToClipboard(boardCapture())
const handleDownload = () => downloadAsImage(boardCapture())

// Mirror the Arena: copy a read-only /share link for all boards and open it.
// The persistence snapshot carries the full content (boards + active + flags
// + mode) in the JSON interchange encoding; links go out in the compact
// binary form, so the snapshot is decoded once and re-encoded for the wire.
const handleCopyLink = () => {
  const multi = decodeTeamData(teamsRestore.snapshot())
  // A link requires the flags, which decoded JSON types as optional.
  if (multi) shareLink(encodeMultiGridStateToLinkUrl({ ...multi, d: packDisplayFlags(toFlags()) }))
}
</script>

<template>
  <main class="sheet-page">
    <!-- DragDropProvider wraps both the boards (TabView panel) and the side panel
         so characters can be dragged between them. -->
    <DragDropProvider>
      <div class="teams-layout">
        <section class="page-panel page-panel-primary teams-main">
          <!-- eager: keep the boards panel mounted across tab switches (board state
               lives in the store, but this avoids remount churn + keeps the export
               target rendered). -->
          <TabView v-model="activeTab" :tabs eager>
            <template #teams>
              <SeasonNotice />
              <TeamsBoards
                v-model:show-perspective="showPerspective"
                v-model:show-skills="showSkills"
                v-model:wrap="wrapBoards"
                :active-mode
                :variant
                :boards-have-content
                :info
                :source-id="teamsRestore.sourceId.value"
                :source-name="sourceTeam?.name ?? null"
                :dirty
                :suggested-name
                :pending-name
                :tap-mode="isSheet"
                :can-wrap
                :breakpoint="currentBreakpoint"
                @switch-mode="handleSwitchMode"
                @select-variant="teamsRestore.switchVariant"
                @new-team="handleNewTeam"
                @save="handleSave"
                @save-as-new="handleSaveAsNew"
                @rename="handleRename"
                @import-match="handleImportMatch"
                @copy-link="handleCopyLink"
                @copy-image="handleCopyImage"
                @download="handleDownload"
              />
            </template>
            <template #imageStitcher>
              <ImageStitcher :paste-active="activeTab === 'imageStitcher'" />
            </template>
          </TabView>
        </section>

        <!-- TeamsPanel's root is BottomSheet, a multi-root (fragment) component that
             v-show can't bind to, so gate visibility with v-if. -->
        <TeamsPanel
          v-if="isGridTab"
          :characters="gameDataStore.characters"
          :artifacts="gameDataStore.artifacts"
          :phantimals="gameDataStore.phantimals"
          :loaded-team-id="sourceTeam?.id ?? null"
          :unsaved-mode="unsaved ? activeMode : null"
          @load-team="handleLoadTeam"
        />
      </div>
    </DragDropProvider>
  </main>
</template>

<style scoped>
.teams-layout {
  display: flex;
  flex-direction: column;
  gap: var(--stack-gap);
  width: 100%;
}

.teams-main {
  display: flex;
  flex-direction: column;
  width: 100%;
}

/* By style, not by script: a pre-rendered page doesn't know the window, and the
   tabs would show until it starts. */
@media (max-width: 768px) {
  .teams-main :deep(.tab-bar) {
    display: none;
  }
}
</style>
