import { computed } from 'vue'

import { useGridContext } from '@/composables/useGridContext'
import { BOARD_SIZE, PORTRAIT_RADIUS } from '@/lib/layout'
import { useGrids } from '@/stores/grids'

// The dash of a skill line along tile edges, in edge lengths, with as long a gap:
// a quarter, so an edge holds a dash on each corner and one on its middle.
export const EDGE_DASH = 0.25

/**
 * Stroke sizes shared by arrows, skill lines and skill tile borders, so every
 * layer draws them alike.
 */
export function useArrowStyle() {
  const grids = useGrids()
  return computed(() => {
    const scale = grids.getHexScale()
    return {
      strokeWidth: Math.max(2, 3 * scale),
      arrowheadSize: Math.max(4, 6 * scale),
      skillBorderWidth: Math.max(3, 4 * scale),
    }
  })
}

/**
 * Geometry of the arrow overlay SVG (GridArrowLayer), aligned to the grid.
 */
export function useArrowLayer() {
  const grids = useGrids()
  const ctx = useGridContext()

  // The layer undoes the board's perspective squash, as portraits do, so strokes
  // and arrowheads keep their shape; the layout's arrow paths come out in these
  // upright coordinates.
  const svgDimensions = computed(() => {
    const size = BOARD_SIZE * grids.getHexScale()
    return { width: size, height: size * ctx.layout.squash }
  })

  const layerStyle = computed(() =>
    ctx.perspective
      ? { transform: `scaleY(${1 / ctx.layout.squash})`, transformOrigin: '0 0' }
      : {},
  )

  // Perspective stands the portraits above their tiles, so arrows between units
  // rise to the portrait centers.
  const layerTransform = computed(() =>
    ctx.perspective
      ? `translate(0, ${-ctx.layout.standingLift(PORTRAIT_RADIUS * grids.getHexScale()) * ctx.layout.squash})`
      : '',
  )

  return { svgDimensions, layerStyle, layerTransform }
}
