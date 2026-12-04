import { computed } from 'vue'

import { useGridContext } from '@/composables/useGridContext'

/**
 * The skill outlines on the shown tiles: for each tile, the colours running
 * along each of its sides, a side keyed by its first corner going clockwise.
 */
export function useSkillOutlines() {
  const ctx = useGridContext()
  return computed(() => {
    const visible = new Set(ctx.visibleHexes.map((hex) => hex.getId()))
    const tiles = new Map<number, Map<number, Set<string>>>()
    for (const { fromHexId, toHexId, fromCorner, toCorner, color } of ctx.skillLines) {
      if (fromCorner === undefined || toCorner === undefined) continue
      if (fromHexId !== toHexId || !visible.has(fromHexId)) continue
      const corner = (toCorner - fromCorner + 6) % 6 === 1 ? fromCorner : toCorner
      const sides = tiles.get(fromHexId) ?? new Map<number, Set<string>>()
      tiles.set(fromHexId, sides.set(corner, (sides.get(corner) ?? new Set()).add(color)))
    }
    return tiles
  })
}
