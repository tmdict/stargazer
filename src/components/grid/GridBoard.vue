<script setup lang="ts">
/* One board on the Teams page: the active-ring chrome around a reused
   GridContainer, plus the board's own controls: its map, swap, copy, download
   and clear. Interacting with the board (anywhere) makes it the active board,
   which is what picker clicks and the maps list target. GridContainer
   provides the board's context to its descendants. */

import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'

import ArenaPreviewGrid from '@/components/grid/ArenaPreviewGrid.vue'
import GridContainer from '@/components/grid/GridContainer.vue'
import TeamPowerDock from '@/components/grid/TeamPowerDock.vue'
import TeamPowerPanel from '@/components/grid/TeamPowerPanel.vue'
import IconCopy from '@/components/ui/IconCopy.vue'
import IconDownload from '@/components/ui/IconDownload.vue'
import IconSwap from '@/components/ui/IconSwap.vue'
import IconTiles from '@/components/ui/IconTiles.vue'
import IconTrash from '@/components/ui/IconTrash.vue'
import SelectionPopup from '@/components/ui/SelectionPopup.vue'
import { useArmedConfirm } from '@/composables/useArmedConfirm'
import { useGridExport } from '@/composables/useGridExport'
import type { GridInfoView } from '@/composables/useGridInfoPrefs'
import { useGridSwap } from '@/composables/useGridSwap'
import { useSelectionState } from '@/composables/useSelectionState'
import { getMapByKey } from '@/lib/maps'
import type { GridContext } from '@/stores/gridContext'
import { useGrids } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'
import { mapDisplayName } from '@/utils/nameFormatting'
import { VIEWPORT_MARGIN, viewportHeight } from '@/utils/viewport'

const { context, info, showSkills, tapMode } = defineProps<{
  context: GridContext
  info: GridInfoView
  showSkills: boolean
  // Mobile: tap a cell to target it for the picker sheet; desktop: the on-grid
  // popup. Driven by the page's breakpoint (the picker is a sheet at the same width).
  tapMode: boolean
}>()

const grids = useGrids()
const i18n = useI18nStore()
const {
  isSwapping,
  sourceId,
  pendingId,
  startFromButton,
  startFromKey,
  onOverlayDown,
  onOverlayUp,
  onOverlayClick,
  clearOverlayPress,
} = useGridSwap()
const { copyToClipboard, downloadAsImage } = useGridExport()
const { requestTab, clearTargetHex } = useSelectionState()

const isActive = computed(() => grids.activeId === context.id)
const isSwapSource = computed(() => sourceId.value === context.id)
const isSwapPending = computed(() => pendingId.value === context.id)

const boardName = computed(() => {
  const map = getMapByKey(context.currentMap)
  return [
    i18n.t('app.sl-map', { n: grids.contexts.indexOf(context) + 1 }),
    ...(map ? [mapDisplayName(i18n.t, context.currentMap, map.name)] : []),
  ].join(', ')
})
const swapLabel = computed(() =>
  isSwapSource.value
    ? i18n.t('app.cancel')
    : `${i18n.t(isSwapPending.value ? 'app.swap-confirm' : 'app.swap')}: ${boardName.value}`,
)

// The overlays go as a swap ends, so the focus on one of them moves to the swap
// button of the active board: the target, or the source after a cancel. It can
// take the focus once it is no longer inert.
const swapButton = useTemplateRef<HTMLElement>('swapButton')
watch(isSwapping, async (swapping) => {
  if (swapping || !isActive.value) return
  if (!document.activeElement?.closest('.board-swap-overlay')) return
  await nextTick()
  swapButton.value?.focus({ preventScroll: true })
})

// Choosing the boards of a swap makes neither of them active.
const handleFocusIn = (): void => {
  if (!isSwapping.value) grids.setActive(context.id)
}

// Export only this board: its .perspective-container holds the grid without the
// active ring (on .grid-board) or these action buttons (siblings). Mirrors the
// single-grid copy/download.
const boardImageOptions = () => ({
  target: `[data-grid-board-id="${context.id}"] .perspective-container`,
  filePrefix: 'team',
})
const handleCopyImage = () => copyToClipboard(boardImageOptions())
const handleDownloadImage = () => downloadAsImage(boardImageOptions())

// The board's map, picked as a hero is: on the sheet layout from the bottom
// sheet's maps list, which acts on the active board, and elsewhere from a popup
// of every map's picture. The popup stays on the roomier side of its chip, so
// that a second press on the chip closes it instead of landing on a map.
const MAP_POPUP_GAP = 4
const mapPopup = ref<{
  position: { x: number; y: number }
  above: boolean
  maxHeight: string
} | null>(null)
const closeMapPopup = (): void => {
  mapPopup.value = null
}
const toggleMapPopup = (e: MouseEvent): void => {
  if (tapMode) {
    // A key press on the chip sends no pointerdown to make its board active.
    grids.setActive(context.id)
    requestTab('maps')
    return
  }
  if (mapPopup.value) return closeMapPopup()
  const chip = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const roomAbove = chip.top - MAP_POPUP_GAP - VIEWPORT_MARGIN
  const roomBelow = viewportHeight() - chip.bottom - MAP_POPUP_GAP - VIEWPORT_MARGIN
  const above = roomAbove > roomBelow
  mapPopup.value = {
    position: { x: chip.left, y: above ? chip.top - MAP_POPUP_GAP : chip.bottom + MAP_POPUP_GAP },
    above,
    maxHeight: `${Math.max(roomAbove, roomBelow)}px`,
  }
}
const handleMap = (map: string): void => {
  closeMapPopup()
  // A tile tapped before may be another side's on the new map, or hold a unit.
  if (grids.moveToMap(context, map)) clearTargetHex()
}
// The popup is wider than a phone, and a turned screen can change the layout.
watch(() => tapMode, closeMapPopup)

const { armed, confirm } = useArmedConfirm()
const clearLabel = computed(() => i18n.t(armed.value !== null ? 'app.confirm' : 'app.clear'))
const handleClear = (): void => {
  if (confirm('clear')) context.clear()
}
</script>

<template>
  <div
    class="grid-board"
    :class="{ active: isActive }"
    :data-grid-board-id="context.id"
    @pointerdown="grids.setActive(context.id)"
    @focusin="handleFocusIn"
  >
    <GridContainer :context :info :show-skills :tap-mode trim-sides :inert="isSwapping" />

    <template v-if="info.heroCard">
      <TeamPowerPanel :context :show-upgrades="info.upgrades" :inert="isSwapping" />
      <TeamPowerDock :context :show-upgrades="info.upgrades" :inert="isSwapping" />
    </template>

    <div class="board-actions capture-exclude" :inert="isSwapping && !isSwapSource">
      <!-- These clicks reach the document, where an open popup closes on a
           press outside it. -->
      <button
        type="button"
        class="board-action board-map"
        :title="i18n.t('app.map')"
        :aria-label="i18n.t('app.map')"
        :aria-expanded="mapPopup !== null"
        @click="toggleMapPopup"
      >
        <IconTiles :size="20" />
      </button>
      <button
        ref="swapButton"
        type="button"
        class="board-action board-swap"
        :title="i18n.t('app.swap')"
        :aria-label="i18n.t('app.swap')"
        @pointerdown="startFromButton(context.id, $event, !tapMode)"
        @click.stop="startFromKey(context.id, $event)"
      >
        <IconSwap :size="16" />
      </button>
      <button
        type="button"
        class="board-action board-copy"
        :title="i18n.t('app.copy')"
        :aria-label="i18n.t('app.copy')"
        @click="handleCopyImage"
      >
        <IconCopy :size="16" />
      </button>
      <button
        type="button"
        class="board-action board-download"
        :title="i18n.t('app.download')"
        :aria-label="i18n.t('app.download')"
        @click="handleDownloadImage"
      >
        <IconDownload :size="16" />
      </button>
      <button
        type="button"
        class="board-action board-clear"
        :class="{ 'confirm-armed': armed !== null }"
        :title="clearLabel"
        :aria-label="clearLabel"
        @click="handleClear"
      >
        <IconTrash :size="16" />
      </button>
    </div>

    <Teleport to="body">
      <SelectionPopup
        v-if="mapPopup"
        class="board-map-popup"
        :style="{ '--selection-popup-max-height': mapPopup.maxHeight }"
        :label="i18n.t('app.map')"
        :position="mapPopup.position"
        :above="mapPopup.above"
        @close="closeMapPopup"
      >
        <ArenaPreviewGrid
          class="board-map-maps"
          bare
          :selected="context.currentMap"
          @arena-selected="handleMap"
        />
      </SelectionPopup>
    </Teleport>

    <!-- A pickable overlay over every board during a swap (source = cancel zone, others
         = targets) that also blocks cell input. Resolving on a tap rather than a press
         lets a swipe scroll the row instead of selecting; on the tap layout the first
         tap previews and a second confirms. -->
    <button
      v-if="isSwapping"
      type="button"
      class="board-swap-overlay"
      :class="{ source: isSwapSource, pending: isSwapPending }"
      :aria-label="swapLabel"
      @click="onOverlayClick(context.id, $event)"
      @pointerdown.stop="onOverlayDown(context.id, $event)"
      @pointerup="onOverlayUp(context.id, $event)"
      @pointercancel="clearOverlayPress"
    >
      <span v-if="!isSwapSource" class="board-swap-hint">
        {{ isSwapPending ? i18n.t('app.swap-confirm') : i18n.t('app.swap') }}
      </span>
    </button>
  </div>
</template>

<style scoped>
.grid-board {
  position: relative;
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--spacing-sm);
  border: 2px solid transparent;
  border-radius: var(--radius-large);
  cursor: pointer;
  transition:
    border-color var(--transition-fast),
    background var(--transition-fast);
}

.grid-board.active {
  border-color: var(--color-primary);
}

.grid-board:hover:not(.active) {
  border-color: var(--color-border-light);
  background: var(--color-bg-subtle);
}

.board-actions {
  position: relative;
  right: calc(100% / 28);
  display: flex;
  gap: var(--spacing-md);
  margin-top: var(--spacing-sm);
}

.board-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 999px;
  color: #fff;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.board-swap {
  background: var(--color-primary);
  /* Drag starts here; suppress native text-selection / touch scrolling on press. */
  touch-action: none;
  user-select: none;
}

.board-swap:hover {
  background: var(--color-primary-hover);
}

.board-clear {
  background: var(--color-danger);
}

.board-clear:hover,
.board-clear.confirm-armed {
  background: var(--color-danger-hover);
}

.board-copy,
.board-download,
.board-map {
  background: var(--color-neutral);
}

.board-copy:hover,
.board-download:hover,
.board-map:hover {
  background: var(--color-neutral-hover);
}

.board-map-popup {
  --selection-popup-max-width: none;
}

.board-map-maps {
  --arena-thumbnail-size: 116px;
  width: 43.75rem;
  min-height: 0;
  margin-top: -2px;
  padding-top: 2px;
  overflow-y: auto;
}

.board-swap-overlay {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-large);
  border: 2px dashed var(--color-primary);
  background: color-mix(in srgb, var(--color-primary) 12%, transparent);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.board-swap-overlay:hover {
  background: var(--color-primary-tint);
}

.board-swap-overlay.pending {
  background: var(--color-primary-tint);
  border-style: solid;
}

.board-swap-overlay.source {
  border-style: solid;
  border-color: var(--color-border-light);
  background: color-mix(in srgb, var(--color-contrast) 6%, transparent);
  cursor: default;
}

.board-swap-hint {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-primary);
  background: var(--color-bg-raised);
  border-radius: var(--radius-medium);
  padding: var(--spacing-xs) var(--spacing-md);
  box-shadow: var(--shadow-float);
}
</style>
