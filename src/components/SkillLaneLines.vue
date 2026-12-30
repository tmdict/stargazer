<script setup lang="ts">
/* Skill lines along the sides of a lane. They run past the units beside it, so in
   the flat view they are drawn over the portraits (SkillTargeting). In perspective
   the portraits stand up in front of the tiles, where a line over them would cross
   their faces, so there it lies on the board (GridTiles). */

import { computed } from 'vue'

import GridLine from './grid/GridLine.vue'
import { useArrowStyle } from '@/composables/useArrowLayer'
import { useGridContext } from '@/composables/useGridContext'
import { clipLaneBoundary } from '@/lib/skills/utils/line'

const ctx = useGridContext()
const arrowStyle = useArrowStyle()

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
  <g pointer-events="none">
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
