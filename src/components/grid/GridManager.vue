<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'

import BuffTileTooltip from './BuffTileTooltip.vue'
import GridArrows from './GridArrows.vue'
import GridArtifacts from './GridArtifacts.vue'
import GridCharacters from './GridCharacters.vue'
import GridTiles from './GridTiles.vue'
import CharacterSelectionPopup from '@/components/CharacterSelectionPopup.vue'
import SlPlacementCard from '@/components/guide/sl/SlPlacementCard.vue'
import SkillTargeting from '@/components/SkillTargeting.vue'
import { useDragDrop, useDragDropRegistration } from '@/composables/useDragDrop'
import { useGridContext } from '@/composables/useGridContext'
import { useGridHoverTooltip } from '@/composables/useGridHoverTooltip'
import type { GridInfoView } from '@/composables/useGridInfoPrefs'
import { usePlacementTips } from '@/composables/usePlacementTips'
import { useSelectionState } from '@/composables/useSelectionState'
import { hasCharacter, teamHasOpenSlot } from '@/lib/characters/character'
import type { Hex } from '@/lib/hex'
import { buffsAt } from '@/lib/mapModeLists'
import { getTeamFromTileState } from '@/lib/types/state'
import { useGrids } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'
import { useOpeningStore } from '@/stores/opening'
import { screenPointToSvg, svgPointToScreen, visibleHexAt } from '@/utils/gridScreenPosition'
import { isKeyClick } from '@/utils/keyboard'
import { defineLazyComponent } from '@/utils/lazyComponent'
import { isTouchClick } from '@/utils/pointer'

interface Props {
  // Display toggle props
  info: GridInfoView
  showSkills: boolean
  // Map editor props
  isMapEditorMode: boolean
  // Interaction control
  readonly?: boolean
  // The sheet layout's tap-to-place instead of the desktop popup.
  tapMode?: boolean
}

const props = defineProps<Props>()

// An Honor Duel board's artifact layer brings the mode's catalog with it, so
// an Arena board loads neither.
const DuelArtifacts = defineLazyComponent(() => import('@/components/hd/DuelArtifacts.vue'))
const OpeningBoard = defineLazyComponent(() => import('@/components/opening/OpeningBoard.vue'))

const ctx = useGridContext()
const grids = useGrids()
const i18n = useI18nStore()

const { hoveredHexId, handleDrop, dropHandled, setDropHandled } = useDragDrop()
const { registerBoard, unregisterBoard } = useDragDropRegistration()

const rootEl = ref<HTMLElement | null>(null)

// GridTiles exposes its root SVG for screen→SVG coordinate conversion
const gridTilesRef = ref<InstanceType<typeof GridTiles> | null>(null)
const gridCharactersRef = ref<InstanceType<typeof GridCharacters> | null>(null)

const {
  card: rulesCard,
  faded: rulesFaded,
  anchor: rulesAnchor,
  hover: tipsHover,
} = usePlacementTips(
  () => props.info.rules,
  () => gridTilesRef.value?.svgEl,
  () => gridCharactersRef.value?.liftActionsEl,
)
const rulesArtifactMark = computed(() => rulesCard.value && (rulesCard.value.artifact ?? 'faded'))

const handleUnitEnter = (hexId: number) => {
  gridTilesRef.value?.unitEnter(hexId)
  tipsHover.enter(hexId)
}
const handleUnitLeave = (hexId: number) => {
  gridTilesRef.value?.unitLeave(hexId)
  tipsHover.leave(hexId)
}

// An empty buff tile's card; a unit's card names the tile it stands on.
const {
  hoveredEl: buffTileEl,
  hovered: buffTileCard,
  show: showBuffTileCard,
  hide: hideBuffTileCard,
} = useGridHoverTooltip<string[], Element>(() => [ctx.placements, ctx.buffs])

const handleTileEnter = (event: MouseEvent, hexId: number) => {
  if (!props.info.buffTiles || hasCharacter(ctx.grid, hexId)) return
  const buffs = buffsAt(ctx.buffs, hexId)
  if (buffs.length) showBuffTileCard(event, buffs)
}

/* The Opening list's steps after Start are a copy to look at. Any press on the
 * board goes back to Start and then counts, so a drag carries on, except a plain
 * press on a unit, which would take it off the board, and any press on a unit a
 * step has moved. */
const opening = useOpeningStore()
type LookedAt = 'board' | 'unit' | 'moved unit'
let pressedCopy: LookedAt | null = null

const handleCopyPress = (event: Event) => {
  pressedCopy = null
  if (!opening.step) return
  const unit = (event.target as Element).closest<HTMLElement>('[data-unit-hex]')
  const placed = Number(unit?.dataset.unitHex)
  const moved = unit && opening.placedStands?.get(placed)?.tile !== placed
  pressedCopy = unit ? (moved ? 'moved unit' : 'unit') : 'board'
  opening.toStart()
  if (moved) event.stopPropagation()
}
const handleCopyDrag = (event: DragEvent) => {
  if (pressedCopy !== 'moved unit') return
  event.preventDefault()
  event.stopPropagation()
}
// A key press comes as a click alone, with no press of its own before it.
const handleCopyClick = (event: MouseEvent) => {
  if (opening.step || isKeyClick(event)) handleCopyPress(event)
  if (pressedCopy === 'unit' || pressedCopy === 'moved unit') event.stopPropagation()
}

const showCharacterModal = ref(false)
const modalHex = ref<Hex | null>(null)
const modalPosition = ref({ x: 0, y: 0 })

// Mobile/tablet places via the pull-up picker sheet: a cell tap targets the tile,
// or drops a lifted hero onto it. The desktop popup is used only at full scale.
const { liftedHexId, liftedGridId, setTargetHex, clearLiftedHex } = useSelectionState()

/* All hex-click semantics live here: map-editor paint, the lifted-hero drop,
 * the sheet-layout tap-target flow, and wide-layout remove-or-pick. A lift
 * exists on any layout (touch gestures lift everywhere), so the drop runs
 * before the layout branch. */
const handleHexClick = (hex: Hex, event: MouseEvent) => {
  // GridTiles paints on the press.
  if (props.readonly || props.isMapEditorMode) return

  const tile = ctx.grid.getTileById(hex.getId())
  // The part of a unit's tile its portrait leaves free stands for the unit.
  if (pressedCopy && tile.characterId !== undefined) return
  const tileTeam = getTeamFromTileState(tile.state)
  if (tileTeam === null) {
    // A non-placement tile cancels a pending lift.
    clearLiftedHex()
    return
  }

  // Drop a lifted hero onto the empty cell through the drop router, so a tap
  // shares every drag gate (page-wide uniqueness, capacity, phantimal team
  // rules). A rejected drop is a silent no-op; either way the lift ends.
  if (liftedHexId.value !== null && tile.characterId === undefined) {
    if (liftedGridId.value !== null) {
      grids.routeLiftDrop(liftedGridId.value, liftedHexId.value, ctx.id, hex.getId())
    }
    clearLiftedHex()
    return
  }

  // The unit's tile stands in for it at the keyboard, which cannot drag, so a
  // key press lifts it as a tap does.
  if (tile.characterId !== undefined && isKeyClick(event)) {
    gridCharactersRef.value?.pressUnit(hex.getId(), tile.characterId, true)
    return
  }

  if (props.tapMode) {
    // Target this empty tile so a picker tap fills it. Allowed even when the
    // team is full: a phantimal can still be placed there, and the picker
    // re-checks character capacity before placing a character.
    if (tile.characterId === undefined) {
      clearLiftedHex()
      setTargetHex(hex.getId(), ctx.id)
    }
    return
  }

  // Wide layout: a mouse click on a placed hero's tile removes it (moves use
  // drag); a touch tap does nothing here, since hero taps belong to the
  // character layer's lift flow and a tile-sliver tap must not delete.
  if (tile.characterId !== undefined) {
    if (!isTouchClick(event)) ctx.remove(hex.getId())
    return
  }

  // The picker can only add: skip a tile whose team has nothing left to fill.
  if (!teamHasOpenSlot(ctx.grid, tileTeam, grids.synergy)) return

  // Anchor the popup near the tapped hex. The perspective transform scales Y,
  // but svgPointToScreen (getScreenCTM) already accounts for it.
  const screenPt = svgPointToScreen(ctx.layout.hexToPixel(hex), gridTilesRef.value?.svgEl)
  if (screenPt) {
    modalPosition.value = {
      x: screenPt.x + 30 * ctx.hexScale,
      y: screenPt.y - 50 * ctx.hexScale,
    }
    modalHex.value = hex
    showCharacterModal.value = true
  }
}

const closeCharacterModal = () => {
  showCharacterModal.value = false
  modalHex.value = null
}

const hexUnderPointer = (x: number, y: number): number | null => {
  const point = screenPointToSvg({ x, y }, gridTilesRef.value?.svgEl)
  return point && visibleHexAt(ctx, point)
}

// Called by DragDropProvider when a drop lands outside a hex tile.
const handleDetectedHexDrop = (event: DragEvent) => {
  if (hoveredHexId.value === null || dropHandled.value) return
  const dropResult = handleDrop(event)
  if (dropResult) {
    setDropHandled(true)
    grids.routeDrop(dropResult, ctx.id, hoveredHexId.value)
  }
}

onMounted(() => {
  if (props.readonly || !rootEl.value) return
  registerBoard(ctx.id, {
    element: rootEl.value,
    hexAt: hexUnderPointer,
    drop: handleDetectedHexDrop,
  })
})

onUnmounted(() => unregisterBoard(ctx.id))
</script>

<template>
  <div
    ref="rootEl"
    class="grid-map"
    @pointerdown.capture="handleCopyPress"
    @dragstart.capture="handleCopyDrag"
    @click.capture="handleCopyClick"
  >
    <!-- Grid tiles (base layer) -->
    <GridTiles
      ref="gridTilesRef"
      :show-tile-ids="info.tileIds"
      :show-coordinates="info.coordinates"
      :is-map-editor-mode
      :show-skills
      :readonly
      :rules="rulesCard"
      :show-buff-tiles="info.buffTiles"
      @hex-click="handleHexClick"
      @tile-enter="handleTileEnter"
      @tile-leave="hideBuffTileCard"
    />

    <!-- Artifact layer (behind characters). Team-view hiding and invert-aware
         front/back are handled inside GridArtifacts. -->
    <GridArtifacts
      v-if="ctx.kind === 'arena'"
      :show-hover="info.hover"
      :show-rules="info.rules"
      :rules-mark="rulesArtifactMark"
      :is-map-editor-mode
      :readonly
      :tap-mode
      @artifact-enter="tipsHover.enterArtifact"
      @artifact-leave="tipsHover.leaveArtifact"
    />
    <DuelArtifacts v-else :show-hover="info.hover" :readonly />

    <!-- Character layer (above artifacts) -->
    <GridCharacters
      ref="gridCharactersRef"
      :show-hover="info.hover"
      :show-rules="info.rules"
      :faded="rulesFaded"
      :stands="opening.placedStands"
      :passed-over="opening.passedOver"
      :show-skin="info.heroSkin"
      :show-skills
      :show-buff-tiles="info.buffTiles"
      :is-map-editor-mode
      :readonly
      :tap-mode
      @unit-enter="handleUnitEnter"
      @unit-leave="handleUnitLeave"
    />

    <SkillTargeting v-if="showSkills" />

    <GridArrows v-if="info.targeting" />
    <OpeningBoard v-if="opening.open && opening.opening" :show-skin="info.heroSkin" />
  </div>

  <SlPlacementCard
    v-if="rulesCard && rulesAnchor"
    :anchor="rulesAnchor"
    :reasons="rulesCard.reasons"
    :also-fine="rulesCard.alsoFine.length > 0"
    :better="rulesCard.better.length > 0"
    page-look
    :hint="i18n.t('app.turn-off-placement-tips')"
  />

  <BuffTileTooltip
    v-if="buffTileEl && buffTileCard"
    :buffs="buffTileCard"
    :target-element="buffTileEl"
    :editing="isMapEditorMode"
  />

  <!-- Teleported out of the map container so its transforms don't skew the popup. -->
  <Teleport to="body">
    <CharacterSelectionPopup
      v-if="showCharacterModal && modalHex"
      :hex="modalHex"
      :position="modalPosition"
      @close="closeCharacterModal"
    />
  </Teleport>
</template>

<style scoped>
.grid-map {
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  isolation: isolate;
}
</style>
