<script setup lang="ts">
import { computed, ref } from 'vue'

import ArtifactImage from '@/components/ArtifactImage.vue'
import ArtifactSelectionPopup from '@/components/ArtifactSelectionPopup.vue'
import ArtifactTooltip from '@/components/ArtifactTooltip.vue'
import GridPointer from '@/components/grid/GridPointer.vue'
import HoldRing from '@/components/ui/HoldRing.vue'
import { useArtifactPlaces } from '@/composables/useArtifactPlaces'
import { useDragDrop } from '@/composables/useDragDrop'
import { useGridContext } from '@/composables/useGridContext'
import { useGridHoverTooltip } from '@/composables/useGridHoverTooltip'
import { useInspect } from '@/composables/useInspect'
import { useLongPress } from '@/composables/useLongPress'
import { useSelectionState } from '@/composables/useSelectionState'
import { useUnitLabels } from '@/composables/useUnitLabels'
import type { ArtifactType } from '@/lib/types/artifact'
import { Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'
import { artifactSlot, useGrids, type ArtifactDragPayload } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'
import { svgPointToScreen } from '@/utils/gridScreenPosition'
import { clickOnKey } from '@/utils/keyboard'
import { localizedDisplayName } from '@/utils/nameFormatting'

import '@/styles/grid-artifact.css'

const props = defineProps<{
  // Gates the hover card only; placement interactions are unaffected.
  showHover: boolean
  // Placement tips, whose card the board draws for the ally artifact, so only
  // the enemy's keeps its hover card.
  showRules: boolean
  // How Placement tips' card marks the ally artifact.
  rulesMark?: 'own' | 'named' | 'faded' | null
  readonly?: boolean
  isMapEditorMode?: boolean
  // The sheet layout's tap-to-sheet instead of the desktop popup.
  tapMode?: boolean
}>()

const emit = defineEmits<{
  artifactEnter: [team: Team]
  artifactLeave: []
}>()

const ctx = useGridContext()
const gameDataStore = useGameDataStore()
const i18n = useI18nStore()
const grids = useGrids()
const { setArtifactTarget, requestTab } = useSelectionState()
const { artifactDragPayload } = useDragDrop()
const { gridPixelSize, sides: places } = useArtifactPlaces(ctx)

// An id with no record is retired seasonal content: the slot stays occupied
// (click still removes, placing another artifact still replaces) and renders a
// placeholder instead of nothing.
const sides = computed(() =>
  places.value.map((side) => {
    const id = artifactSlot(ctx.artifacts, side.team)
    const artifact = (id !== null && gameDataStore.getArtifactById(id)) || null
    return { ...side, artifact, occupied: id !== null }
  }),
)
type ArtifactSide = (typeof sides.value)[number]

// The artifact's cell speaks for it on a board that can be edited, and is its
// stop for the Tab key.
const { placeLabel } = useUnitLabels()
const artifactLabel = ({ artifact, occupied }: ArtifactSide): string | undefined =>
  artifact
    ? localizedDisplayName(i18n.t, 'artifact', artifact.name)
    : occupied
      ? i18n.t('app.retired')
      : undefined
const spoken = (side: ArtifactSide) =>
  showPlaceholders.value
    ? { 'aria-hidden': true }
    : {
        role: 'img',
        'aria-label': placeLabel({ name: artifactLabel(side), team: side.team }),
      }

// Hover tooltip: the same artifact card as the picker, shown only on a still
// hover and only while the hover pref is on. Native HTML5 drag suppresses
// mouse events, so it can't appear mid-drag; the click and dragstart handlers
// also dismiss it, and it clears on any artifact change.
const {
  hoveredEl,
  hovered: hoveredArtifact,
  show,
  hide: hideArtifactTooltip,
} = useGridHoverTooltip<ArtifactType>(() => [ctx.artifacts.ally, ctx.artifacts.enemy])

// Runs on readonly boards too: the card is pure information, gated by the
// pref alone.
const showArtifactTooltip = (event: MouseEvent, artifact: ArtifactType | null, team: Team) => {
  if (!artifact) return
  emit('artifactEnter', team)
  if (props.showHover || (props.showRules && team === Team.ENEMY)) show(event, artifact)
}

const hideArtifactHover = () => {
  emit('artifactLeave')
  hideArtifactTooltip()
}

// This board's host-cell SVG, used to anchor the artifact popup to the clicked
// board (its coordinate space matches the layout, like GridTiles).
const cellLayerRef = ref<SVGSVGElement | null>(null)

// Inspect: long-press or right-click opens the artifact's details. A retired
// artifact has no record and so no details.
const { inspect } = useInspect()

const inspectArtifact = (team: Team): void => {
  const artifact = sides.value.find((side) => side.team === team)?.artifact
  if (!artifact) return
  hideArtifactTooltip()
  void inspect({ kind: 'artifact', artifact })
}

const { pressing: holdingTeam, start: startHold, onContextMenu } = useLongPress(inspectArtifact)

const showPlaceholders = computed(() => !props.readonly && !props.isMapEditorMode)

// An empty host cell opens the artifact picker; a filled cell's icon handles
// removal (handleArtifactClick), mirroring the mouse character flow (empty hex
// → picker, placed hero → remove). Unlike heroes, artifacts have no tap-lift:
// a touch tap on a filled cell also removes, so touch can add and delete
// artifacts but only a mouse drag repositions one (an intended scope cut).
const isClickable = (side: ArtifactSide): boolean => showPlaceholders.value && !side.occupied

const showPopup = ref(false)
const popupTeam = ref<Team | null>(null)
const popupPosition = ref({ x: 0, y: 0 })

const openPopup = (team: Team, center: { x: number; y: number }) => {
  if (props.tapMode) {
    setArtifactTarget(team, ctx.id)
    requestTab('seasonal')
    return
  }
  const screen = svgPointToScreen(center, cellLayerRef.value)
  if (!screen) return
  popupPosition.value = { x: screen.x + 30 * ctx.hexScale, y: screen.y - 50 * ctx.hexScale }
  popupTeam.value = team
  showPopup.value = true
}

const closePopup = () => {
  showPopup.value = false
  popupTeam.value = null
}

const handleArtifactClick = (team: Team) => {
  if (!showPlaceholders.value) return
  hideArtifactTooltip()
  ctx.removeArtifact(team)
}

// Artifact drag-and-drop. A filled icon is the drag source; an empty cell polygon
// and a filled icon are the drop targets (the two-surface split mirrors the existing
// click affordances). Move/swap routing and per-team uniqueness live in
// grids.routeArtifactDrop; a distinct MIME plus stopPropagation keeps this off the
// character drop pipeline. Desktop-only, interactive boards only.
const ARTIFACT_MIME = 'application/artifact'

const canDrag = computed(() => showPlaceholders.value && !props.tapMode)

const handleArtifactDragStart = (event: DragEvent, team: Team) => {
  hideArtifactTooltip()
  if (!canDrag.value || !event.dataTransfer) return
  const payload: ArtifactDragPayload = { sourceCtxId: ctx.id, sourceTeam: team }
  event.dataTransfer.setData(ARTIFACT_MIME, JSON.stringify(payload))
  event.dataTransfer.effectAllowed = 'move'
  artifactDragPayload.value = payload
}

const handleArtifactDragEnd = () => {
  artifactDragPayload.value = null
  invalidDropTeam.value = null
}

// The hovered cell the router would reject. Gating the styling on the mirrored
// payload drops it everywhere the moment the drag ends, so a board whose
// dragleave never fired can't keep a stale highlight.
const invalidDropTeam = ref<Team | null>(null)
const invalidDrop = (team: Team): boolean =>
  artifactDragPayload.value !== null && invalidDropTeam.value === team

const clearInvalidDrop = () => {
  invalidDropTeam.value = null
}

// A valid target accepts the drop; a rejectable one refuses it (not-allowed
// cursor + invalid-drop styling), and stopping propagation keeps the document
// level dragover from accepting it anyway.
const allowArtifactDrop = (event: DragEvent, team: Team) => {
  if (!canDrag.value || !event.dataTransfer?.types.includes(ARTIFACT_MIME)) return
  const payload = artifactDragPayload.value
  if (payload && !grids.canDropArtifact(payload, ctx.id, team)) {
    invalidDropTeam.value = team
    event.stopPropagation()
    return
  }
  invalidDropTeam.value = null
  event.preventDefault()
}

const handleArtifactDrop = (event: DragEvent, targetTeam: Team) => {
  const raw = event.dataTransfer?.getData(ARTIFACT_MIME)
  if (!raw || !canDrag.value) return
  event.stopPropagation()
  event.preventDefault()
  grids.routeArtifactDrop(JSON.parse(raw) as ArtifactDragPayload, ctx.id, targetTeam)
  artifactDragPayload.value = null
  invalidDropTeam.value = null
}
</script>

<template>
  <div class="grid-artifacts">
    <svg
      v-if="showPlaceholders"
      ref="cellLayerRef"
      class="artifact-cell-layer"
      :width="gridPixelSize"
      :height="gridPixelSize"
    >
      <polygon
        v-for="side in sides"
        :key="side.team"
        class="artifact-cell"
        :class="{
          clickable: isClickable(side),
          droppable: canDrag && !side.artifact,
          'invalid-drop': invalidDrop(side.team),
        }"
        :points="side.points"
        role="button"
        tabindex="0"
        :aria-label="
          placeLabel({ name: artifactLabel(side) ?? i18n.t('app.pick-artifact'), team: side.team })
        "
        @keydown="clickOnKey"
        @click="side.occupied ? handleArtifactClick(side.team) : openPopup(side.team, side.center)"
        @dragover="allowArtifactDrop($event, side.team)"
        @dragleave="clearInvalidDrop"
        @drop="handleArtifactDrop($event, side.team)"
      />
    </svg>

    <!-- `front` lifts the icon above the character layer, which would cover it
         in perspective. -->
    <template v-for="side in sides" :key="side.team">
      <div
        v-if="side.occupied"
        class="grid-artifact inspectable"
        :class="[
          {
            readonly,
            'map-editor-disabled': isMapEditorMode,
            front: side.front,
            'invalid-drop': invalidDrop(side.team),
          },
          side.team === Team.ALLY && rulesMark && `rules-${rulesMark}`,
        ]"
        :style="side.style"
        v-bind="spoken(side)"
        :draggable="canDrag && !!side.artifact"
        @click="handleArtifactClick(side.team)"
        @dragstart="handleArtifactDragStart($event, side.team)"
        @dragend="handleArtifactDragEnd"
        @dragover="allowArtifactDrop($event, side.team)"
        @dragleave="clearInvalidDrop"
        @drop="handleArtifactDrop($event, side.team)"
        @mouseenter="showArtifactTooltip($event, side.artifact, side.team)"
        @mouseleave="hideArtifactHover"
        @pointerdown="side.artifact && startHold($event, side.team)"
        @contextmenu="side.artifact && onContextMenu($event, side.team)"
      >
        <div class="artifact-circle">
          <ArtifactImage v-if="side.artifact" :artifact="side.artifact" />
          <span v-else class="retired-artifact" :title="i18n.t('app.retired')">?</span>
        </div>
        <GridPointer v-if="ctx.perspective" />
        <HoldRing v-if="holdingTeam === side.team" />
      </div>
    </template>

    <ArtifactTooltip
      v-if="hoveredEl && hoveredArtifact"
      :artifact="hoveredArtifact"
      :target-element="hoveredEl"
      variant="detailed"
      :hint="[
        i18n.t('app.hold-for-details'),
        i18n.t(showHover ? 'app.turn-off-hover-details' : 'app.turn-off-placement-tips'),
      ]"
    />

    <Teleport to="body">
      <ArtifactSelectionPopup
        v-if="showPopup && popupTeam !== null"
        :team="popupTeam"
        :position="popupPosition"
        @close="closePopup"
      />
    </Teleport>
  </div>
</template>

<style scoped>
/* Under auto an unfilled cell takes no pointer events inside it, so drops there are lost. */
.artifact-cell.droppable {
  pointer-events: all;
}

.artifact-cell.invalid-drop {
  stroke: var(--color-danger-text);
  stroke-width: var(--tile-highlight-stroke-width);
  filter: var(--invalid-drop-glow);
}

.grid-artifact.map-editor-disabled {
  pointer-events: none;
}

.grid-artifact.invalid-drop {
  opacity: 0.55;
}

.grid-artifact.rules-faded {
  opacity: 0.35;
}

.rules-own .artifact-circle {
  box-shadow: 0 0 0 3px var(--placement-ring-focus);
}

.rules-named .artifact-circle {
  box-shadow: 0 0 0 3px var(--placement-ring-named);
}

.retired-artifact {
  color: var(--color-text-secondary);
  font-size: 1.1rem;
  font-weight: 700;
  user-select: none;
}
</style>
