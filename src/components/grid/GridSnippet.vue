<script setup lang="ts">
/* An example board in a note: one map's tiles with highlights, portraits and
   numbers, drawn in a box that fits the tiles. Alone it shows at its drawn
   size; boards that belong together go in a GridSnippetRow. */

import { computed, useId } from 'vue'

import { Grid, type GridTile } from '@/lib/grid'
import { Hex } from '@/lib/hex'
import type { Point } from '@/lib/layout'
import { DEFAULT_MAP, MAPS } from '@/lib/maps'
import { State } from '@/lib/types/state'
import { Team } from '@/lib/types/team'
import { loadCharacterImages } from '@/utils/imageLoader'
import { teamTint } from '@/utils/tileStateFormatting'
import { SNIPPET_BOX, SNIPPET_TILES, snippetLayout } from './snippetBoard'

interface GridStyleConfig {
  // A key of MAPS, for a board that shows that map's walls and deployment tiles.
  map?: string
  numericLabel?: Record<number, number>
  highlight?: number[]
  highlight2?: number[]
  highlight3?: number[]
  // Keyed by hero slug; portraits resolve from the shared character-image map.
  character?: Record<string, number | number[]>
  // Tiles whose portrait is dimmed (units a skill passes over) and tiles whose
  // border is lit (units it takes).
  dimmed?: number[]
  outlined?: number[]
  // A move from one tile to another. A crossed arrow is a move that does not
  // happen.
  arrows?: Array<{ from: number; to: number; crossed?: boolean }>
  imaginaryHexes?: Array<{
    relativeToHex: number
    direction: 1 | 2 | 3 | 4 | 5 | 6 // Clockwise from top-right, starting at 1
    label?: string | number
    fillColor?: string
    strokeColor?: string
    strokeDasharray?: string
  }>
}

const props = defineProps<{
  gridStyle: GridStyleConfig
  // A line of small text under the board.
  caption?: string
}>()

const PORTRAIT_SIZE = 40

// A digit stands as tall as a capital letter, so its middle is 0.36em above
// the baseline. SVG's `middle` baseline centres lowercase letters, which
// leaves digits above the tile's centre.
const DIGIT_DROP = '0.36em'
const WALL_FILL = 'rgba(152, 163, 185, 0.34)'
// An arrow stops this far from a tile's centre, clear of its number, or of
// its portrait where it has one.
const ARROW_GAP = 10
const ARROW_PORTRAIT_GAP = 18
const CROSS_ARM = 4

// Cube-coordinate steps to a neighbour, clockwise from top-right.
const NEIGHBOUR_STEPS = [
  [1, -1, 0],
  [1, 0, -1],
  [0, 1, -1],
  [-1, 1, 0],
  [-1, 0, 1],
  [0, -1, 1],
] as const

const grid = computed(() => new Grid(undefined, MAPS[props.gridStyle.map ?? ''] ?? DEFAULT_MAP))

const fillOf = (tile: GridTile): string => {
  const hexId = tile.hex.getId()
  if (props.gridStyle.highlight?.includes(hexId)) return 'rgba(255, 215, 0, 0.5)'
  if (props.gridStyle.highlight2?.includes(hexId)) return 'rgba(100, 200, 255, 0.3)'
  if (props.gridStyle.highlight3?.includes(hexId)) return 'rgba(150, 100, 255, 0.25)'

  switch (tile.state) {
    case State.AVAILABLE_ALLY:
      return teamTint(Team.ALLY, 0.15)
    case State.AVAILABLE_ENEMY:
      return teamTint(Team.ENEMY, 0.15)
    case State.BLOCKED:
      return WALL_FILL
    default:
      return 'rgba(255, 255, 255, 0.05)'
  }
}

// Walls come last, so their brighter outline is not drawn over by a
// neighbour's.
const tiles = computed(() =>
  grid.value
    .getAllTiles()
    .map((tile) => {
      const fill = fillOf(tile)
      return {
        id: tile.hex.getId(),
        points: snippetLayout.polygonPoints(tile.hex),
        fill,
        wall: tile.state === State.BLOCKED,
      }
    })
    .sort((a, b) => Number(a.wall) - Number(b.wall)),
)

const hasWall = computed(() => tiles.value.some((tile) => tile.wall))

const centerOf = (hexId: number) => snippetLayout.hexToPixel(grid.value.getHexById(hexId))

const portraitImages = loadCharacterImages()

const portraits = computed(() =>
  Object.entries(props.gridStyle.character ?? {}).flatMap(([character, ids]) =>
    [ids].flat().map((hexId) => {
      const center = centerOf(hexId)
      return {
        hexId,
        href: portraitImages[character],
        x: center.x - PORTRAIT_SIZE / 2,
        y: center.y - PORTRAIT_SIZE / 2,
        points: snippetLayout.polygonPoints(grid.value.getHexById(hexId)),
        dimmed: props.gridStyle.dimmed?.includes(hexId) ?? false,
      }
    }),
  ),
)

const numbers = computed(() =>
  Object.entries(props.gridStyle.numericLabel ?? {}).map(([hexId, label]) => ({
    hexId,
    label,
    ...centerOf(Number(hexId)),
  })),
)

const outlines = computed(() =>
  (props.gridStyle.outlined ?? []).map((hexId) => ({
    hexId,
    points: snippetLayout.polygonPoints(grid.value.getHexById(hexId)),
  })),
)

const arrowGap = (hexId: number) =>
  portraits.value.some((portrait) => portrait.hexId === hexId) ? ARROW_PORTRAIT_GAP : ARROW_GAP

// `bow` is how hard the arrow curves, and `invertCurve` turns it to the other
// side.
const arrowCurve = (from: number, to: number, bow: number, invertCurve: boolean) => {
  const { start, control, end } = snippetLayout.getArrowCurve(
    grid.value.getHexById(from),
    grid.value.getHexById(to),
    arrowGap(to),
    { curveScale: bow, invertCurve, startRadius: arrowGap(from) },
  )
  return {
    d: `M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`,
    control,
    middle: {
      x: (start.x + 2 * control.x + end.x) / 4,
      y: (start.y + 2 * control.y + end.y) / 4,
    },
  }
}

// Arrows into one tile would run together near it if they all bowed the same
// way. They fan out: each bows away from the line through the middle of the
// group, harder the further its start is from that line, so the heads land
// apart.
const fannedCurve = (from: number, to: number, starts: Point[]) => {
  const end = centerOf(to)
  const centre = {
    x: starts.reduce((sum, point) => sum + point.x, 0) / starts.length,
    y: starts.reduce((sum, point) => sum + point.y, 0) / starts.length,
  }
  const offLine = (point: Point) =>
    Math.abs((centre.x - end.x) * (point.y - end.y) - (centre.y - end.y) * (point.x - end.x))
  const bow = offLine(centerOf(from)) / Math.max(...starts.map(offLine), 1)
  const away = (curve: ReturnType<typeof arrowCurve>) =>
    Math.hypot(curve.control.x - centre.x, curve.control.y - centre.y)
  return [arrowCurve(from, to, bow, false), arrowCurve(from, to, bow, true)].reduce(
    (best, candidate) => (away(candidate) > away(best) ? candidate : best),
  )
}

const arrows = computed(() => {
  const list = props.gridStyle.arrows ?? []
  return list.map(({ from, to, crossed = false }) => {
    const starts = list.filter((arrow) => arrow.to === to).map((arrow) => centerOf(arrow.from))
    const curve = starts.length > 1 ? fannedCurve(from, to, starts) : arrowCurve(from, to, 1, false)
    return { key: `${from}-${to}`, d: curve.d, crossed, cross: curve.middle }
  })
})

const outsideHexes = computed(() =>
  (props.gridStyle.imaginaryHexes ?? []).map((config) => {
    const base = grid.value.getHexById(config.relativeToHex)
    const [q, r, s] = NEIGHBOUR_STEPS[config.direction - 1]!
    const hex = new Hex(base.q + q, base.r + r, base.s + s, -1)
    return {
      center: snippetLayout.hexToPixel(hex),
      corners: snippetLayout.polygonCorners(hex),
      points: snippetLayout.polygonPoints(hex),
      label: config.label,
      fillColor: config.fillColor || 'rgba(255, 255, 255, 0.05)',
      strokeColor: config.strokeColor || 'rgba(255, 255, 255, 0.4)',
      strokeDasharray: config.strokeDasharray || '3,2',
    }
  }),
)

// A hex outside the board would be cut off by the drawing's box, so the box
// grows. It grows equally on opposite sides, so that boards set side by side
// keep their grids in line.
const frame = computed(() => {
  const corners = outsideHexes.value.flatMap((hex) => hex.corners)
  const overhang = (values: number[], min: number, max: number) =>
    Math.ceil(Math.max(0, ...values.map((value) => Math.max(min - value, value - max))))
  const padX = overhang(
    corners.map((corner) => corner.x),
    SNIPPET_TILES.minX,
    SNIPPET_TILES.maxX,
  )
  const padY = overhang(
    corners.map((corner) => corner.y),
    SNIPPET_TILES.minY,
    SNIPPET_TILES.maxY,
  )
  return {
    x: SNIPPET_BOX.x - padX,
    y: SNIPPET_BOX.y - padY,
    width: SNIPPET_BOX.width + 2 * padX,
    height: SNIPPET_BOX.height + 2 * padY,
  }
})

// A portrait takes the first clip shape on the page with the id it names, and
// a board in a hidden part of the page draws none, so each board's ids are its
// own.
const uid = useId()
</script>

<template>
  <figure class="grid-snippet" :style="{ '--board-width': `${frame.width}px` }">
    <svg :viewBox="`${frame.x} ${frame.y} ${frame.width} ${frame.height}`">
      <defs>
        <clipPath
          v-for="portrait in portraits"
          :id="`${uid}-hex-${portrait.hexId}`"
          :key="portrait.hexId"
        >
          <polygon :points="portrait.points" />
        </clipPath>
        <pattern
          v-if="hasWall"
          :id="`${uid}-wall`"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line class="wall-stripe" x1="0" y1="0" x2="0" y2="6" />
        </pattern>
        <marker
          v-if="arrows.length"
          :id="`${uid}-arrowhead`"
          markerWidth="4"
          markerHeight="4"
          refX="3"
          refY="2"
          orient="auto"
        >
          <polygon class="arrowhead" points="0 0, 4 2, 0 4" />
        </marker>
      </defs>

      <template v-for="tile in tiles" :key="tile.id">
        <polygon class="tile" :points="tile.points" :fill="tile.fill" />
        <polygon v-if="tile.wall" class="wall" :points="tile.points" :fill="`url(#${uid}-wall)`" />
      </template>

      <image
        v-for="portrait in portraits"
        :key="`portrait-${portrait.hexId}`"
        :href="portrait.href"
        :x="portrait.x"
        :y="portrait.y"
        :width="PORTRAIT_SIZE"
        :height="PORTRAIT_SIZE"
        preserveAspectRatio="xMidYMid meet"
        :clip-path="`url(#${uid}-hex-${portrait.hexId})`"
        :opacity="portrait.dimmed ? 0.35 : undefined"
      />

      <text
        v-for="number in numbers"
        :key="`number-${number.hexId}`"
        class="number"
        :x="number.x"
        :y="number.y"
        :dy="DIGIT_DROP"
      >
        {{ number.label }}
      </text>

      <polygon
        v-for="outline in outlines"
        :key="`outline-${outline.hexId}`"
        class="lit"
        :points="outline.points"
      />

      <g v-for="arrow in arrows" :key="`arrow-${arrow.key}`" :class="{ crossed: arrow.crossed }">
        <path class="arrow" :d="arrow.d" :marker-end="`url(#${uid}-arrowhead)`" />
        <path
          v-if="arrow.crossed"
          class="cross"
          :d="`M ${arrow.cross.x - CROSS_ARM} ${arrow.cross.y - CROSS_ARM} l ${2 * CROSS_ARM} ${2 * CROSS_ARM} m ${-2 * CROSS_ARM} 0 l ${2 * CROSS_ARM} ${-2 * CROSS_ARM}`"
        />
      </g>

      <g v-for="(hex, index) in outsideHexes" :key="`outside-${index}`">
        <polygon
          :points="hex.points"
          :fill="hex.fillColor"
          :stroke="hex.strokeColor"
          stroke-width="1"
          :stroke-dasharray="hex.strokeDasharray"
        />
        <text v-if="hex.label" class="number" :x="hex.center.x" :y="hex.center.y" :dy="DIGIT_DROP">
          {{ hex.label }}
        </text>
      </g>
    </svg>
    <figcaption v-if="caption" class="grid-snippet-caption reading-meta">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.grid-snippet {
  width: var(--board-width);
  max-width: 100%;
  margin: var(--spacing-lg) auto;
}

.grid-snippet svg {
  display: block;
  width: 100%;
  height: auto;
}

.grid-snippet-caption {
  margin-top: var(--spacing-xs);
  text-align: center;
}

.tile {
  stroke: rgba(255, 255, 255, 0.2);
  stroke-width: 1;
}

.wall {
  stroke: rgba(170, 180, 200, 0.85);
  stroke-width: 1;
}

.wall-stripe {
  stroke: rgba(255, 255, 255, 0.22);
  stroke-width: 2;
}

.lit {
  fill: none;
  stroke: rgb(255, 215, 0);
  stroke-width: 2;
}

.arrow,
.cross {
  fill: none;
  stroke: rgba(255, 255, 255, 0.9);
  stroke-width: 1.5;
  stroke-linecap: round;
}

.arrowhead {
  fill: rgba(255, 255, 255, 0.9);
}

.crossed .arrow {
  stroke-dasharray: 4 4;
}

.cross {
  stroke: rgb(255, 107, 107);
  stroke-width: 2;
}

.number {
  fill: #fff;
  font-size: 14px;
  font-weight: bold;
  text-anchor: middle;
  text-shadow:
    0 0 3px rgba(0, 0, 0, 0.8),
    0 0 6px rgba(0, 0, 0, 0.5);
}
</style>
