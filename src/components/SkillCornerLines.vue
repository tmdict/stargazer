<script setup lang="ts">
/* Skill lines traced along tile corners (tile and area outlines, dashed borders,
   lane boundaries).
   They lie on the board's surface, so GridTiles draws them in its own SVG, under
   the artifact icons and portraits that stand above the tiles in perspective. */

import { computed } from 'vue'

import GridLine from './grid/GridLine.vue'
import { EDGE_DASH, useArrowStyle } from '@/composables/useArrowLayer'
import { useGridContext } from '@/composables/useGridContext'
import { useSkillOutlines } from '@/composables/useSkillOutlines'
import { insetPolygon, type Point } from '@/lib/layout'
import { clipLaneBoundary } from '@/lib/skills/utils/line'

const { cornerMarkTiles } = defineProps<{
  // Tiles whose corners carry another mark, as a buff tile's do.
  cornerMarkTiles: readonly number[]
}>()

const ctx = useGridContext()
const arrowStyle = useArrowStyle()
const outlines = useSkillOutlines()

// One outline's dashes along a tile side, in side lengths from its first corner,
// `width` being the line's width there. Alone, an outline has a dash on each
// corner and one in the middle, and at a corner the halves join the next side's
// into one dash. The outlines sharing a side take turns: dashes come that many
// times as often and as much shorter, each outline keeping one in turn, and a
// dash is trimmed only where its round ends would run into the next turn's.
// Where another mark holds the tile's corners, they share the side's middle half.
const sideDash = (turn: number, turns: number, cornersHeld: boolean, width: number) => {
  const place = (2 * EDGE_DASH) / turns
  const dash = Math.max(Math.min(EDGE_DASH / turns, place - width), 0)
  const middle = cornersHeld ? 0.5 - EDGE_DASH + (turn + 0.5) * place : turn * place
  return {
    array: `${dash} ${(cornersHeld ? 1 : 2 * EDGE_DASH) - dash}`,
    offset: dash / 2 - middle,
  }
}

// A same-hex line that is not a dashed border (below) is one side of an outline
// round a tile or an area, drawn just inside its tile, past a skill border on the
// edge, so a border and an outline on one tile both stay whole and outlines
// meeting at an edge from either side lie side by side. Each outline's sides move
// in and the tile's others stay, so a side runs on to meet its outline's next
// one, on the neighbouring tile where the area turns inward. Turns are measured
// along the tile's ring of moved-in sides, so the outlines sharing a side keep in
// step whatever their ends; colours are sorted, as a border's are.
const outlineSides = computed(() => {
  const held = new Set(cornerMarkTiles)
  const { skillBorderWidth, strokeWidth } = arrowStyle.value
  const inset = (skillBorderWidth + strokeWidth) / 2
  return [...outlines.value].flatMap(([hexId, { inside: sides }]) => {
    if (!sides.size) return []
    const corners = ctx.layout.polygonCorners(ctx.grid.getHexById(hexId))
    const ring = insetPolygon(corners, inset)
    const ringOf = (color: string) =>
      insetPolygon(
        corners,
        corners.map((_, k) => (sides.get(k)?.has(color) ? inset : 0)),
      )
    return [...sides].flatMap(([corner, colors]) => {
      const from = ring[corner]!
      const to = ring[(corner + 1) % ring.length]!
      const length = Math.hypot(to.x - from.x, to.y - from.y)
      const along = (p: Point) =>
        ((p.x - from.x) * (to.x - from.x) + (p.y - from.y) * (to.y - from.y)) / length ** 2
      const turns = [...colors].sort()
      return turns.map((color, turn) => {
        const own = ringOf(color)
        const start = own[corner]!
        const end = own[(corner + 1) % own.length]!
        const dash = sideDash(turn, turns.length, held.has(hexId), strokeWidth / length)
        return {
          key: `${hexId}-${corner}-${color}`,
          path: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
          color,
          dash: {
            pathLength: along(end) - along(start),
            'stroke-dasharray': dash.array,
            'stroke-dashoffset': dash.offset + along(start),
          },
        }
      })
    })
  })
})

// A dashed border is a skill border with gaps: on the tile edge at a border's
// width and strength, so it reads as part of the bordered area it continues, and
// where it meets that area's border its dashes fall on the solid line.
const edgeSides = computed(() => {
  const held = new Set(cornerMarkTiles)
  const { skillBorderWidth } = arrowStyle.value
  return [...outlines.value].flatMap(([hexId, { edge }]) => {
    const corners = ctx.layout.polygonCorners(ctx.grid.getHexById(hexId))
    return [...edge].flatMap(([corner, colors]) => {
      const from = corners[corner]!
      const to = corners[(corner + 1) % corners.length]!
      const length = Math.hypot(to.x - from.x, to.y - from.y)
      const turns = [...colors].sort()
      return turns.map((color, turn) => {
        const dash = sideDash(turn, turns.length, held.has(hexId), skillBorderWidth / length)
        return {
          key: `${hexId}-${corner}-${color}`,
          path: `M ${from.x} ${from.y} L ${to.x} ${to.y}`,
          color,
          dash: { pathLength: 1, 'stroke-dasharray': dash.array, 'stroke-dashoffset': dash.offset },
        }
      })
    })
  })
})

// A two-hex line is a lane boundary: it spans the visible cells of its lane and the
// adjacent lane it borders, so it runs edge to edge across the shown region (the
// whole grid outside team view).
const laneLines = computed(() =>
  ctx.skillLines.flatMap((line) => {
    if (line.fromCorner === undefined || line.toCorner === undefined) return []
    if (line.fromHexId === line.toHexId) return []
    const laneS = ctx.grid.getHexById(line.fromHexId).s
    const clip = clipLaneBoundary(ctx.visibleHexes, laneS, line.fromCorner)
    if (!clip) return []
    return [
      {
        ...clip,
        color: line.color,
        fromHex: ctx.grid.getHexById(clip.fromHexId),
        toHex: ctx.grid.getHexById(clip.toHexId),
      },
    ]
  }),
)
</script>

<template>
  <g class="skill-corner-lines" pointer-events="none">
    <path
      v-for="side in edgeSides"
      :key="side.key"
      :d="side.path"
      :style="{ stroke: side.color }"
      :stroke-width="arrowStyle.skillBorderWidth"
      v-bind="side.dash"
      fill="none"
      stroke-linecap="round"
    />
    <path
      v-for="side in outlineSides"
      :key="side.key"
      class="outline-side"
      :d="side.path"
      :style="{ stroke: side.color }"
      :stroke-width="arrowStyle.strokeWidth"
      v-bind="side.dash"
      fill="none"
      stroke-linecap="round"
    />
    <GridLine
      v-for="(line, idx) in laneLines"
      :key="idx"
      :start-hex="line.fromHex"
      :end-hex="line.toHex"
      :start-corner="line.fromCorner"
      :end-corner="line.toCorner"
      :color="line.color"
      :stroke-width="arrowStyle.strokeWidth"
    />
  </g>
</template>

<style scoped>
.outline-side {
  opacity: var(--skill-line-opacity);
}
</style>
