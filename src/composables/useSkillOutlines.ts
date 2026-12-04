import { computed } from 'vue'

import { useGridContext } from '@/composables/useGridContext'

// The colours running along each side of a tile, a side keyed by its first
// corner going clockwise.
type TileSides = Map<number, Set<string>>

/**
 * The skill outlines on the shown tiles: for each tile, the sides of the
 * outlines drawn inside it and of the dashed borders drawn on its edge.
 */
export function useSkillOutlines() {
  const ctx = useGridContext()
  return computed(() => {
    const visible = new Set(ctx.visibleHexes.map((hex) => hex.getId()))
    const tiles = new Map<number, { inside: TileSides; edge: TileSides }>()
    for (const { fromHexId, toHexId, fromCorner, toCorner, color, edge } of ctx.skillLines) {
      if (fromCorner === undefined || toCorner === undefined) continue
      if (fromHexId !== toHexId || !visible.has(fromHexId)) continue
      const corner = (toCorner - fromCorner + 6) % 6 === 1 ? fromCorner : toCorner
      const tile = tiles.get(fromHexId) ?? { inside: new Map(), edge: new Map() }
      const sides = edge ? tile.edge : tile.inside
      sides.set(corner, (sides.get(corner) ?? new Set()).add(color))
      tiles.set(fromHexId, tile)
    }
    return tiles
  })
}
