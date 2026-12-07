<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'

import DragDropProvider from '@/components/DragDropProvider.vue'
import GridContainer from '@/components/grid/GridContainer.vue'
import GridInfoToggle from '@/components/grid/GridInfoToggle.vue'
import TeamPowerPanel from '@/components/grid/TeamPowerPanel.vue'
import DuelHeroCard from '@/components/hd/DuelHeroCard.vue'
import BoardsRow from '@/components/teams/BoardsRow.vue'
import IconClose from '@/components/ui/IconClose.vue'
import IconEdit from '@/components/ui/IconEdit.vue'
import { useBoardFit } from '@/composables/useBoardFit'
import { useBreakpoint } from '@/composables/useBreakpoint'
import {
  deriveGridInfoView,
  duelGridInfoView,
  useGridInfoPrefs,
} from '@/composables/useGridInfoPrefs'
import { useSelectionState } from '@/composables/useSelectionState'
import { useToast } from '@/composables/useToast'
import { HONOR_DUEL_IN_PACK } from '@/lib/hd/pack'
import { SITE_ORIGIN } from '@/lib/site'
import { decodeLinkFromUrl } from '@/lib/teams/codec'
import { unpackDisplayFlags, type DisplayFlags } from '@/lib/teams/gridStateSerializer'
import { TEAM_MODES, teamModeForBoardCount } from '@/lib/teams/modes'
import { useBoardRestore } from '@/stores/boardRestore'
import { useDuelBoard } from '@/stores/duelBoard'
import { useGameDataStore } from '@/stores/gameData'
import { useGridStore } from '@/stores/grid'
import { useGrids } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'
import { isNarrowBreakpoint } from '@/utils/breakpoints'
import { getDuelLinkFromRoute, getEncodedStateFromRoute } from '@/utils/linkState'
import { teamsBoardSize } from '@/utils/teamsBoardSize'

import '@/styles/content.css'
import '@/styles/modal.css'

const gridStore = useGridStore()
const grids = useGrids()
const gameDataStore = useGameDataStore()
const i18nStore = useI18nStore()
const boardRestore = useBoardRestore()
const duelBoard = useDuelBoard()
const { success } = useToast()
const route = useRoute()

// An `hd` link is an Honor Duel board's and comes first, as on the Arena page.
const duelAtLoad = HONOR_DUEL_IN_PACK ? getDuelLinkFromRoute(route.query) : null
const isDuel = duelAtLoad !== null

// The payload names its own mode: arena renders the single-board viewer,
// team modes the multi viewer.
const encodedAtLoad = isDuel ? null : getEncodedStateFromRoute(route.query)
const linkAtLoad = encodedAtLoad !== null ? decodeLinkFromUrl(encodedAtLoad) : null
const isMultiBoard = ref(linkAtLoad !== null && linkAtLoad.mode !== 'arena')

// Multi reuses the Teams board sizing; single keeps the Arena breakpoint sizing.
// The single board is rebuilt so it shows what the link carries, without the
// map pick or the hidden skills of the page that opened it; multi and an Honor
// Duel board rebuild on restore.
if (isMultiBoard.value) {
  grids.hexSizeMode = 'fixed-medium'
} else {
  grids.setGridCount(1)
  grids.hexSizeMode = 'breakpoint'
}
// The viewer opens flat, and a lift made on the page that opened it would
// otherwise stay on this read-only board, controls included.
grids.perspective = false
useSelectionState().clearLiftedHex()
const activeContext = computed(() => grids.active!)

// Set canonical link for share page
useHead({
  title: 'Share | Stargazer',
  meta: [{ property: 'og:url', content: `${SITE_ORIGIN}/share` }],
  link: [{ rel: 'canonical', href: `${SITE_ORIGIN}/share` }],
})

// Breakpoint drives responsive sizing only (don't auto-flatten on mobile). Multi
// pins the Teams board size per breakpoint; single is sized by useBreakpoint, and
// on a phone to the card's width.
const { currentBreakpoint, showPerspective } = useBreakpoint({ autoFlattenOnMobile: false })
const card = ref<HTMLElement>()
useBoardFit(card)
const canWrap = computed(() => !isNarrowBreakpoint(currentBreakpoint.value))
const applyMultiSize = () => {
  if (isMultiBoard.value) grids.hexSize = teamsBoardSize(currentBreakpoint.value)
}
applyMultiSize()
watch(currentBreakpoint, applyMultiSize)

const hasValidGrid = ref(false)
const showSkills = ref(false)
const wrapBoards = ref(false) // Two rows of boards vs one row

// Grid-info visibility is the viewer's own shared pref, not the link's.
const { prefs: gridInfoPrefs } = useGridInfoPrefs()
const info = computed(() => {
  const view = deriveGridInfoView(gridInfoPrefs)
  return isDuel ? duelGridInfoView(view) : view
})

// Initialize data immediately (synchronous)
gameDataStore.initializeData()

const applyFlags = (flags: Required<DisplayFlags>): void => {
  showPerspective.value = flags.showPerspective
  showSkills.value = flags.showSkills
  gridStore.teamView = flags.teamView
  gridStore.inverted = flags.inverted
  // A stray wrap bit on a payload whose mode has no wrap layout is ignored.
  const mode = teamModeForBoardCount(grids.contexts.length)
  wrapBoards.value = flags.wrap && mode !== undefined && TEAM_MODES[mode].canWrap
}

// Restore state from URL
const restoreStateFromUrl = () => {
  if (isDuel) {
    const state = duelBoard.open(duelAtLoad)
    if (state) applyFlags(unpackDisplayFlags(state.d))
    return state !== null
  }
  if (!linkAtLoad) return false
  const result = isMultiBoard.value
    ? boardRestore.restoreMultiFromDecodedState(linkAtLoad)
    : boardRestore.restoreFromEncodedState(encodedAtLoad)
  if (!result.success) return false

  applyFlags(unpackDisplayFlags(linkAtLoad.d))
  return true
}

// Check for valid grid state on mount
onMounted(() => {
  if (gameDataStore.dataLoaded) {
    hasValidGrid.value = restoreStateFromUrl()
  }

  // Check if we came from copy link action
  if (history.state?.linkCopied) {
    success(i18nStore.t('app.copied-clipboard'))
  }
})

// The pencil opens this shared setup in its editable page (Arena for a single
// board, its Honor Duel tab for an Honor Duel board, the 5 v 5 boards for
// multi), which overwrites that page's saved state. Dismissing (backdrop /
// close) instead goes to the bare page, leaving it untouched.
const dismissLink = computed(() => {
  if (isDuel) return '/?tab=honorDuel'
  return isMultiBoard.value ? '/teams' : '/'
})
const editLink = computed(() => {
  if (isDuel) return `/?hd=${duelAtLoad}`
  return encodedAtLoad ? `${dismissLink.value}?g=${encodedAtLoad}` : dismissLink.value
})
</script>

<template>
  <div class="overlay">
    <!-- Backdrop dismiss: back to the saved page, not the shared setup. -->
    <a :href="dismissLink" class="backdrop-link" :aria-label="i18nStore.t('app.share-back')"></a>

    <!-- Content container -->
    <div
      v-if="hasValidGrid"
      ref="card"
      class="grid-wrapper glass-panel"
      :class="{ multi: isMultiBoard }"
    >
      <!-- Edit opens the shared setup in its editable page; close dismisses to it. -->
      <div class="buttons">
        <GridInfoToggle share />
        <a
          :href="editLink"
          class="button"
          :aria-label="i18nStore.t('app.share-edit')"
          :title="i18nStore.t('app.share-edit')"
        >
          <IconEdit :size="18" />
        </a>
        <a
          :href="dismissLink"
          class="button"
          :aria-label="i18nStore.t('app.share-back')"
          :title="i18nStore.t('app.share-back')"
        >
          <IconClose />
        </a>
      </div>

      <DragDropProvider>
        <!-- Several boards reuse the Teams boards row, including its wrap layout. -->
        <BoardsRow
          v-if="isMultiBoard"
          :wrap="wrapBoards"
          :can-wrap
          :board-count="grids.contexts.length"
        >
          <div v-for="ctx in grids.contexts" :key="ctx.id" class="share-board">
            <GridContainer :context="ctx" :info :show-skills :readonly="true" />
            <TeamPowerPanel
              v-if="info.heroCard"
              :context="ctx"
              :show-upgrades="info.upgrades"
              readonly
            />
          </div>
        </BoardsRow>
        <div v-else class="share-board">
          <GridContainer :context="activeContext" :info :show-skills :readonly="true" />
          <template v-if="info.heroCard">
            <DuelHeroCard v-if="isDuel" :context="activeContext" readonly />
            <TeamPowerPanel
              v-else
              :context="activeContext"
              :show-upgrades="info.upgrades"
              readonly
            />
          </template>
        </div>
      </DragDropProvider>
    </div>

    <!-- Empty state -->
    <div v-else class="empty-state glass-panel">
      <p>{{ i18nStore.t('app.share-invalid') }}</p>
      <a href="/" class="rowan-link" aria-label="Stargazer" title="Stargazer">
        <img src="@/assets/rowan.gif" alt="logo" class="rowan-gif" />
      </a>
    </div>
  </div>
</template>

<style scoped>
.grid-wrapper {
  padding: 56px 10px 10px;
  /* The overlay's align-items: center would center a box taller than the
     overlay too, leaving its top half beyond scroll reach; auto margins
     collapse instead, so the box starts at the top and scrolls. */
  margin: auto;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* As a flex item its automatic minimum width would be the full five-board row,
   so zero it to let the box shrink to the overlay. */
.grid-wrapper.multi {
  display: block;
  min-width: 0;
}

.share-board {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.share-board :deep(.team-power) {
  background: color-mix(in srgb, var(--color-bg-raised) 85%, transparent);
  border-radius: 6px;
}

.empty-state {
  box-shadow: none;
  padding: 60px 40px;
  text-align: center;
}

.empty-state p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 18px;
  margin: 0 0 24px 0;
}

.rowan-link {
  display: inline-block;
  text-decoration: none;
  transition: transform 0.2s ease;
}

.rowan-link:hover {
  transform: scale(1.05);
}

.rowan-gif {
  display: block;
  width: 120px;
  height: auto;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .overlay {
    align-items: flex-start;
  }

  .grid-wrapper {
    margin: 80px 20px;
  }

  .empty-state {
    padding: 40px 20px;
  }
}

/* On a phone the card spans the overlay, so its width never follows the board.
   The board's box is wider than the screen there and runs past it only as empty
   margin. */
@media (max-width: 480px) {
  .overlay {
    align-items: flex-start;
    overflow-x: hidden;
  }

  .grid-wrapper {
    flex: 1;
    min-width: 0;
    margin: 80px 4px;
    padding: 52px 4px 4px;
  }

  .empty-state {
    padding: 30px 15px;
  }

  .empty-state p {
    font-size: 16px;
  }
}
</style>
