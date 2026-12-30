<script setup lang="ts">
import { computed, ref, useId, watchEffect } from 'vue'

import BuffTileMarks from './BuffTileMarks.vue'
import TileBevel from './TileBevel.vue'
import TileHatch from './TileHatch.vue'
import TileHatchPatterns from './TileHatchPatterns.vue'
import SkillCornerLines from '@/components/SkillCornerLines.vue'
import SkillLaneLines from '@/components/SkillLaneLines.vue'
import { useArrowStyle } from '@/composables/useArrowLayer'
import { useDragDrop } from '@/composables/useDragDrop'
import { useGridContext } from '@/composables/useGridContext'
import type { PlacementTip } from '@/composables/usePlacementTips'
import { useSelectionState } from '@/composables/useSelectionState'
import { useSkillOutlines } from '@/composables/useSkillOutlines'
import { useUnitLabels } from '@/composables/useUnitLabels'
import { hasCharacter } from '@/lib/characters/character'
import type { Hex } from '@/lib/hex'
import { BASE_HEX_RADIUS, BOARD_SIZE, insetPolygon, toPoints, type Point } from '@/lib/layout'
import { buffsAt } from '@/lib/mapModeLists'
import { getTeamFromTileState, State } from '@/lib/types/state'
import { useGrids } from '@/stores/grids'
import { useMapEditorStore } from '@/stores/mapEditor'
import { clickOnKey } from '@/utils/keyboard'
import {
  compareWallDrawOrder,
  getTileFillColor,
  getTileStrokeColor,
  getWallStrokeColor,
  insetPoints,
  OUTLINE_INSET,
} from '@/utils/tileStateFormatting'

interface Props {
  showTileIds: boolean
  showCoordinates: boolean
  isMapEditorMode: boolean
  showSkills: boolean
  readonly?: boolean
  rules?: PlacementTip | null
  showBuffTiles?: boolean
}

const props = defineProps<Props>()

// Every board hovers its tiles, a readonly one too, for the cards GridManager draws.
const emit = defineEmits<{
  tileEnter: [event: MouseEvent, hexId: number]
  tileLeave: []
  // The DOM event travels along so the handler can tell a touch tap from a
  // mouse click.
  hexClick: [hex: Hex, event: MouseEvent]
}>()

// Base (unscaled) render constants
const BASE_STROKE_WIDTH = 2
const HEX_ID_FONT_SIZE = 18
const COORDINATE_FONT_SIZE = 8
const TEXT_ROTATION = 30
// Skill fill-paints are blended into one opaque color, not a translucent layer,
// so an exported PNG has no partial alpha for a viewer to composite against its
// own background. Kept below the arrow opacity (0.8); a full-cell tint reads strong.
const SKILL_FILL_PERCENT = 35

const {
  handleDragOver,
  handleDrop,
  hasCharacterData,
  draggedUnit,
  hoveredHexId,
  hoveredGridId,
  lastDropHexId,
  lastDropGridId,
  isDragging,
  setHoveredHex,
  setDropHandled,
} = useDragDrop()

// Root SVG, exposed for GridManager's screen→SVG coordinate conversion
const svgEl = ref<SVGSVGElement | null>(null)
const ctx = useGridContext()
const grids = useGrids()
const arrowStyle = useArrowStyle()
const outlines = useSkillOutlines()
const mapEditorStore = useMapEditorStore()
const { unitName, placeLabel } = useUnitLabels()

// Mobile: the tile tapped to target placement (highlighted until a hero fills it).
// Board-qualified so only this board's tapped tile lights up, not the same hex id
// on every 5 v 5 board.
const { targetHexId, targetGridId, liftedHexId, liftedGridId, clearLiftedHex } = useSelectionState()

// Non-drag hover; drag hover is the shared hoveredHexId.
const hoveredHex = ref<number | null>(null)

// Map editor drag-to-paint: a press with the main button on the board paints
// the tile under it and every tile it crosses until it ends.
const isMapEditorDragging = ref(false)

const textTransform = (hex: Hex) => {
  const pos = ctx.layout.hexToPixel(hex)
  return `rotate(${TEXT_ROTATION},${pos.x},${pos.y})`
}

const getHexFill = (hex: Hex) => {
  const baseFill = getTileFillColor(ctx.grid.getTile(hex).state)
  if (props.showSkills) {
    // Sorted, so a tile two skills fill shows the same one of their colours
    // whatever order the units were placed in.
    const fill = [...(ctx.getTileFillModifier(hex.getId()) ?? [])].sort()[0]
    if (fill) return `color-mix(in srgb, ${fill} ${SKILL_FILL_PERCENT}%, ${baseFill})`
  }
  return baseFill
}

const shouldShowHexId = (hex: Hex) => {
  const state = ctx.grid.getTile(hex).state
  return state !== State.BLOCKED
}

// Hover is suppressed during a drag and for a 100ms grace period after it:
// mouse events fire as soon as isDragging drops and would otherwise flash a
// hover highlight on the drop hex before the drag UI has cleaned up.
const blockHover = ref(false)

const svgDimensions = computed(() => {
  const size = BOARD_SIZE * ctx.hexScale
  return { width: size, height: size }
})

const scaledFontSizes = computed(() => {
  const scale = ctx.hexScale
  return {
    hexId: Math.max(10, HEX_ID_FONT_SIZE * scale),
    coordinate: Math.max(6, COORDINATE_FONT_SIZE * scale),
  }
})

const scaledStrokeWidth = computed(() => {
  const scale = ctx.hexScale
  return Math.max(1, BASE_STROKE_WIDTH * scale)
})

const cornersOf = (hexId: number): Point[] => ctx.layout.polygonCorners(ctx.grid.getHexById(hexId))

const rulesMarks = computed(() => {
  const rules = props.rules
  if (!rules) return null
  const scale = ctx.hexScale
  return {
    outlines: [
      ...rules.alsoFine.map((hexId) => ({ hexId, better: false })),
      ...rules.better.map((hexId) => ({ hexId, better: true })),
    ].map(({ hexId, better }) => ({
      hexId,
      better,
      tile: toPoints(cornersOf(hexId)),
      inner: insetPoints(cornersOf(hexId), OUTLINE_INSET),
    })),
    // A focus ring comes last, so it keeps an edge it shares with an amber one.
    rings: [...[...rules.named].filter((hexId) => !rules.own.has(hexId)), ...rules.own].map(
      (hexId) => ({ hexId, focus: rules.own.has(hexId), points: toPoints(cornersOf(hexId)) }),
    ),
    dash: `${5 * scale} ${4 * scale}`,
    outline: 2.4 * scale,
    ring: 3.2 * scale,
  }
})

const buffMarks = computed(() => {
  if (!props.showBuffTiles) return []
  return ctx.visibleHexes.flatMap((hex) => {
    const buffs = buffsAt(ctx.buffs, hex.getId())
    return buffs.length
      ? [{ hexId: hex.getId(), buffs, corners: ctx.layout.polygonCorners(hex) }]
      : []
  })
})
const buffMarkTiles = computed(() => buffMarks.value.map(({ hexId }) => hexId))

let blockHoverTimeout: number | null = null
watchEffect(() => {
  if (isDragging.value) {
    blockHover.value = true
    hoveredHex.value = null
    if (blockHoverTimeout) {
      clearTimeout(blockHoverTimeout)
      blockHoverTimeout = null
    }
  } else if (blockHover.value) {
    blockHoverTimeout = window.setTimeout(() => {
      blockHover.value = false
      // Restore the hover highlight on the drop tile (this board only).
      if (lastDropHexId.value !== null && lastDropGridId.value === ctx.id) {
        hoveredHex.value = lastDropHexId.value
        lastDropHexId.value = null
        lastDropGridId.value = null
      }
      blockHoverTimeout = null
    }, 100)
  }
})

const handleHexMouseEnter = (event: MouseEvent, hex: Hex) => {
  if (!blockHover.value) {
    hoveredHex.value = hex.getId()
  }

  // `buttons` also ends a stroke whose release the board never saw.
  if (props.isMapEditorMode && isMapEditorDragging.value && event.buttons & 1) {
    mapEditorStore.paint(hex.getId())
  }
}

const handleHexMouseDown = (event: MouseEvent, hex: Hex) => {
  if (props.isMapEditorMode && event.button === 0) mapEditorStore.paint(hex.getId())
}

const handleHexMouseLeave = (hex: Hex) => {
  if (hoveredHex.value === hex.getId()) {
    hoveredHex.value = null
  }
}

const handleTileEnter = (event: MouseEvent, hex: Hex) => {
  if (!props.readonly) handleHexMouseEnter(event, hex)
  emit('tileEnter', event, hex.getId())
}

const handleTileLeave = (hex: Hex) => {
  if (!props.readonly) handleHexMouseLeave(hex)
  emit('tileLeave')
}

const handleMapEditorMouseDown = (event: MouseEvent) => {
  isMapEditorDragging.value = props.isMapEditorMode && event.button === 0
}

const handleMapEditorMouseUp = () => {
  isMapEditorDragging.value = false
}

// Hybrid drag detection: the tile's own SVG events plus the provider's
// position-based detection, which still sees the hex when a character
// portrait sits over the tile and swallows its events.
const handleHexDragOver = (event: DragEvent, hex: Hex) => {
  if (hasCharacterData(event)) {
    handleDragOver(event)
    setHoveredHex(hex.getId(), ctx.id)
  }
}

const handleHexDragLeave = (_event: DragEvent, hex: Hex) => {
  // Only clear once position detection confirms the pointer left this hex;
  // dragleave also fires when moving onto the portrait above the same tile.
  const currentDetectedHex = hoveredHexId.value
  if (currentDetectedHex !== hex.getId()) {
    setHoveredHex(null)
  }
}

// A tile drop must not also be processed by DragDropProvider's document-level
// drop listener: stopPropagation keeps the event from bubbling there, and
// dropHandled is the provider's own check for the same case.
const handleHexDrop = (event: DragEvent, hex: Hex) => {
  event.stopPropagation()
  event.preventDefault()

  const dropResult = handleDrop(event)
  if (dropResult) {
    setDropHandled(true)
    grids.routeDrop(dropResult, ctx.id, hex.getId())
  }
}

const getHexDropClass = (hex: Hex) => {
  const hexId = hex.getId()
  const isOccupied = hasCharacter(ctx.grid, hexId)
  const isDragHover =
    isDragging.value && hoveredGridId.value === ctx.id && hoveredHexId.value === hexId

  // canDropCharacter is routeDrop's own gate, so the hover cue matches the drop
  // for every routing-layer rejection; per-grid engine rejections and
  // mid-transaction failures still resolve at drop time as silent no-ops.
  let validDropZone = false
  if (isDragHover && draggedUnit.value) {
    validDropZone = grids.canDropCharacter(
      draggedUnit.value.characterId,
      draggedUnit.value.sourceGridId,
      draggedUnit.value.sourceHexId,
      ctx.id,
      hexId,
    )
  }

  return {
    'drop-target': true,
    occupied: isOccupied,
    'drag-hover': isDragHover,
    'invalid-drop': isDragHover && !validDropZone,
    hover: hoveredHex.value === hexId,
    targeted: targetHexId.value === hexId && targetGridId.value === ctx.id,
    lifted: isLifted(hexId),
  }
}

const isLifted = (hexId: number): boolean =>
  liftedHexId.value === hexId && liftedGridId.value === ctx.id

// A deployment tile is one stop for the Tab key, with a unit on it or not, so
// the focus stays where it is as units come and go. The portrait over it takes
// none, and a key press here is one on the unit (GridManager).
const tileButton = (hex: Hex) => {
  if (props.readonly || props.isMapEditorMode) return undefined
  const { state, characterId } = ctx.grid.getTile(hex)
  const team = getTeamFromTileState(state)
  if (team === null) return undefined
  const tile = hex.getId()
  const occupied = characterId !== undefined
  return {
    role: 'button',
    tabindex: 0,
    'aria-label': placeLabel({ name: occupied ? unitName(characterId) : undefined, tile, team }),
    'aria-pressed': occupied ? isLifted(tile) : undefined,
    onKeydown: clickOnKey,
  }
}

const getHexStroke = (hex: Hex) => getTileStrokeColor(ctx.grid.getTile(hex).state)

// A tile's skill borders are bands a border wide along its sides, the colours
// taking the sides in turn: one colour rings the tile, and several each keep
// whole sides, so a colour still reads as itself in the perspective view, where
// the portraits hide part of the ring. With more colours than sides, every side
// is cut into as many equal pieces as it takes to give each colour one. Sorted,
// so a tile looks the same whatever order the units were placed in. A colour's
// pieces are one path, so no seam shows where two of them meet. A band is drawn in
// two parts that overlap inside the tile: outer, from outside the edge to a quarter
// of a border in, and inner, the half inside the tile. Each edge of the band is drawn
// once, so it smooths as a single band's would, and the overlap hides the join.
const getSkillBorders = (
  hex: Hex,
  part: 'outer' | 'inner',
): Array<{ color: string; path: string }> => {
  const colors = [...(ctx.getTileColorModifier(hex.getId()) ?? [])].sort()
  const corners = ctx.layout.polygonCorners(hex)
  const half = arrowStyle.value.skillBorderWidth / 2
  const outer = part === 'outer' ? insetPolygon(corners, -half) : corners
  const inner = insetPolygon(corners, part === 'outer' ? half / 2 : half)
  const cuts = Math.ceil(colors.length / corners.length)
  const at = (ring: Point[], piece: number): Point => {
    const k = Math.floor(piece / cuts)
    const t = (piece % cuts) / cuts
    const [a, b] = [ring[k % ring.length]!, ring[(k + 1) % ring.length]!]
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
  }
  const paths = colors.map(() => '')
  for (let piece = 0; piece < corners.length * cuts; piece++) {
    const band = [at(outer, piece), at(outer, piece + 1), at(inner, piece + 1), at(inner, piece)]
    paths[piece % colors.length] += `M${toPoints(band)}Z`
  }
  return colors.map((color, i) => ({ color, path: paths[i]! }))
}

const hasSkillHighlight = (hex: Hex) => {
  if (!props.showSkills) return false
  return ctx.getTileColorModifier(hex.getId()) !== undefined
}

// Render layers: SVG has no z-index, so stacking is draw order. Open ground
// comes first, so its outline, dimmer in the dark look, never covers the edge
// of a deployment tile or wall beside it.
const isOpenGround = (hex: Hex) => ctx.grid.getTile(hex).state === State.DEFAULT
const regularHexes = computed(() =>
  ctx.visibleHexes
    .filter((hex) => !hasSkillHighlight(hex))
    .sort((a, b) => Number(isOpenGround(b)) - Number(isOpenGround(a))),
)
const skillHighlightedHexes = computed(() =>
  ctx.visibleHexes.filter((hex) => hasSkillHighlight(hex)),
)

// The hatch layer sits under the skill-highlight layer, whose opaque fills
// would hide it, so a skill-highlighted wall shows its highlight instead.
const hatchId = useId()
const wallHexes = computed(() =>
  regularHexes.value.flatMap((hex) => {
    const state = ctx.grid.getTile(hex).state
    const stroke = getWallStrokeColor(state)
    if (!stroke) return []
    const corners = ctx.layout.polygonCorners(hex)
    return [
      {
        id: hex.getId(),
        state,
        stroke,
        corners,
        points: toPoints(corners),
      },
    ]
  }),
)

const wallBorderHexes = computed(() =>
  [...wallHexes.value].sort((a, b) => compareWallDrawOrder(a.state, b.state)),
)

// The dark look's inner line would show in an outline's gaps, so a tile with an
// outline or a dashed border leaves it out, as a tile with a skill border does.
const framedHexes = computed(() =>
  regularHexes.value
    .filter((hex) => !isOpenGround(hex) && !(props.showSkills && outlines.value.has(hex.getId())))
    .map((hex) => ({ id: hex.getId(), corners: ctx.layout.polygonCorners(hex) })),
)

// A portrait covers its tile, so the board passes the pointer entering and
// leaving a unit here to light the tile under it.
const unitEnter = (hexId: number) => {
  if (!blockHover.value && !props.readonly) {
    hoveredHex.value = hexId
  }
}

const unitLeave = (hexId: number) => {
  if (hoveredHex.value === hexId && !props.readonly) {
    hoveredHex.value = null
  }
}

defineExpose({ svgEl, unitEnter, unitLeave })
</script>

<template>
  <svg
    ref="svgEl"
    :width="svgDimensions.width"
    :height="svgDimensions.height"
    class="grid-tiles"
    :data-readonly="readonly"
    @mousedown="handleMapEditorMouseDown"
    @mouseup="handleMapEditorMouseUp"
    @mouseleave="handleMapEditorMouseUp"
    @keydown.esc="clearLiftedHex"
  >
    <defs>
      <TileHatchPatterns :id="hatchId" :hex-size="ctx.layout.size.x" board />
    </defs>
    <g>
      <g>
        <g v-for="hex in regularHexes" :key="hex.getId()" class="grid-tile">
          <polygon
            :points="ctx.layout.polygonPoints(hex)"
            :style="{ fill: getHexFill(hex), stroke: getHexStroke(hex) }"
            :stroke-width="scaledStrokeWidth"
          />
        </g>

        <TileHatch
          v-for="tile in wallHexes"
          :key="`hatch-${tile.id}`"
          class="grid-tile"
          :pattern-id="hatchId"
          :state="tile.state"
          :corners="tile.corners"
        />

        <!-- Darker wall seams win over lighter borders, but skill paint takes priority. -->
        <polygon
          v-for="tile in wallBorderHexes"
          :key="`wall-border-${tile.id}`"
          class="grid-tile"
          :points="tile.points"
          fill="none"
          :style="{ stroke: tile.stroke }"
          :stroke-width="scaledStrokeWidth"
        />

        <TileBevel
          v-for="tile in framedHexes"
          :key="`bevel-${tile.id}`"
          :corners="tile.corners"
          :outline-width="scaledStrokeWidth"
        />

        <!-- Skill-highlighted hexes (render on top to ensure skill borders are visible) -->
        <g
          v-for="hex in skillHighlightedHexes"
          :key="`skill-${hex.getId()}`"
          class="grid-tile skill-highlighted"
        >
          <polygon :points="ctx.layout.polygonPoints(hex)" :style="{ fill: getHexFill(hex) }" />
          <path
            v-for="border in getSkillBorders(hex, 'outer')"
            :key="border.color"
            :d="border.path"
            :style="{ fill: border.color }"
          />
        </g>

        <!-- Every bordered tile's inner half, over all the outer parts, so on a line two
             bordered tiles share each keeps its own half, whichever is drawn later. -->
        <template v-for="hex in skillHighlightedHexes" :key="`skill-inner-${hex.getId()}`">
          <path
            v-for="border in getSkillBorders(hex, 'inner')"
            :key="border.color"
            :d="border.path"
            :style="{ fill: border.color }"
          />
        </template>

        <template v-if="showSkills">
          <SkillCornerLines :corner-mark-tiles="buffMarkTiles" />
          <SkillLaneLines v-if="ctx.perspective" />
        </template>

        <!-- Board information like the tile numbers, so it stays in exported images. -->
        <BuffTileMarks :tiles="buffMarks" :hex-size="ctx.hexScale * BASE_HEX_RADIUS" />

        <!-- Text layer (render once for all hexes, on top of all tile polygons) -->
        <g v-for="hex in ctx.visibleHexes" :key="`text-${hex.getId()}`" class="hex-text">
          <text
            v-if="showTileIds && shouldShowHexId(hex)"
            :x="ctx.layout.hexToPixel(hex).x"
            :y="ctx.layout.hexToPixel(hex).y + 6"
            text-anchor="middle"
            class="tile-id"
            :font-size="scaledFontSizes.hexId"
            font-family="monospace"
            :transform="textTransform(hex)"
          >
            {{ hex.getId() }}
          </text>
          <text
            v-if="showCoordinates"
            :x="ctx.layout.hexToPixel(hex).x"
            :y="ctx.layout.hexToPixel(hex).y + 18"
            text-anchor="middle"
            class="tile-coordinate"
            :font-size="scaledFontSizes.coordinate"
            font-family="monospace"
            :transform="textTransform(hex)"
          >
            ({{ hex.q }},{{ hex.r }},{{ hex.s }})
          </text>
        </g>

        <!-- Invisible event layer. The topmost SVG layer that takes pointer events,
             so it receives the hover, click, and drop events; the tile polygons above
             are visual only. The HTML character portraits are not under it (they keep
             pointer-events: auto so they can be dragged), so a drag hovering over a
             portrait is resolved by DragDropProvider's position-based hex detection
             instead of by this layer. -->
        <g
          v-for="hex in ctx.visibleHexes"
          :key="`event-${hex.getId()}`"
          class="grid-event-layer capture-exclude"
          :class="getHexDropClass(hex)"
        >
          <polygon
            :points="ctx.layout.polygonPoints(hex)"
            fill="transparent"
            stroke="transparent"
            stroke-width="0"
            v-bind="tileButton(hex)"
            @click="!readonly && emit('hexClick', hex, $event)"
            @mousedown="handleHexMouseDown($event, hex)"
            @mouseenter="handleTileEnter($event, hex)"
            @mouseleave="handleTileLeave(hex)"
            @dragover="!readonly && handleHexDragOver($event, hex)"
            @dragleave="!readonly && handleHexDragLeave($event, hex)"
            @drop="!readonly && handleHexDrop($event, hex)"
          />
        </g>

        <!-- Above the event layer and taking no pointer events, so the card's
             ring is not hidden under the hovered tile's highlight. -->
        <g v-if="rulesMarks" class="rules-marks capture-exclude">
          <template v-for="tile in rulesMarks.outlines" :key="`rules-${tile.hexId}`">
            <polygon class="rules-fill" :class="{ better: tile.better }" :points="tile.tile" />
            <polygon
              class="rules-outline"
              :class="{ better: tile.better }"
              :points="tile.inner"
              :stroke-width="rulesMarks.outline"
              :stroke-dasharray="tile.better ? undefined : rulesMarks.dash"
            />
          </template>
          <polygon
            v-for="ring in rulesMarks.rings"
            :key="`rules-ring-${ring.hexId}`"
            class="rules-ring"
            :class="{ focus: ring.focus }"
            :points="ring.points"
            :stroke-width="rulesMarks.ring"
          />
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.grid-tiles {
  max-width: 100%;
  height: auto;
}

.grid-tile {
  cursor: pointer;
}

.grid-tiles[data-readonly='true'] .grid-tile {
  cursor: default;
}

.hex-text {
  pointer-events: none;
}

.rules-marks {
  pointer-events: none;
  stroke-linejoin: round;
}

.rules-fill {
  fill: var(--placement-also-fine);
  fill-opacity: 0.12;
}

.rules-fill.better {
  fill: var(--placement-better);
  fill-opacity: 0.16;
}

.rules-outline {
  fill: none;
  stroke: var(--placement-also-fine);
}

.rules-outline.better {
  stroke: var(--placement-better);
}

.rules-ring {
  fill: none;
  stroke: var(--placement-ring-named);
}

.rules-ring.focus {
  stroke: var(--placement-ring-focus);
}

.tile-id {
  fill: var(--tile-text);
}

.tile-coordinate {
  fill: var(--tile-coordinate);
}

.grid-event-layer {
  cursor: pointer;
  pointer-events: all;
}

.grid-tiles[data-readonly='true'] .grid-event-layer {
  cursor: default;
}

.grid-event-layer polygon {
  pointer-events: all;
  transition:
    fill 0.2s ease,
    stroke 0.2s ease,
    stroke-width 0.2s ease;
}

.grid-event-layer polygon:focus-visible,
.grid-event-layer.drop-target.drag-hover polygon,
.grid-event-layer.drop-target:not(.drag-hover).hover polygon {
  fill: var(--tile-highlight-fill);
  stroke-width: var(--tile-highlight-stroke-width);
}

.grid-event-layer.drop-target.drag-hover:not(.occupied):not(.invalid-drop) polygon {
  stroke: var(--tile-highlight-stroke);
  filter: drop-shadow(0 0 8px color-mix(in srgb, var(--color-primary) 40%, transparent));
}

.grid-event-layer.drop-target.drag-hover.occupied:not(.invalid-drop) polygon {
  stroke: #ff9800;
  filter: drop-shadow(0 0 8px rgba(255, 152, 0, 0.4));
}

.grid-event-layer.drop-target.drag-hover.invalid-drop polygon {
  stroke: var(--color-danger-text);
  filter: var(--invalid-drop-glow);
}

.grid-event-layer polygon:focus-visible,
.grid-event-layer.drop-target:not(.drag-hover).hover polygon {
  outline: none;
  stroke: var(--tile-highlight-stroke);
}

.grid-event-layer.targeted polygon {
  fill: var(--tile-targeted-fill);
  stroke: #f7d87c;
  stroke-width: var(--tile-highlight-stroke-width);
}

.grid-event-layer.lifted polygon {
  fill: var(--color-primary-tint-strong);
  stroke: var(--tile-highlight-stroke);
  stroke-width: var(--tile-highlight-stroke-width);
}
</style>
