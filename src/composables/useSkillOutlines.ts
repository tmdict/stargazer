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
    // A dashed border lies on the edge itself, so where two tiles both draw the
    // side they share, each would cover the other's dashes: the side goes on the
    // lower-numbered tile once, both tiles' colours taking turns. The side from
    // corner c faces neighbour direction (c + 2) % 6, whose side from corner
    // (c + 3) % 6 it is.
    for (const [hexId, { edge }] of tiles) {
      const hex = ctx.grid.getHexById(hexId)
      for (const [corner, colors] of edge) {
        const across = ctx.grid.getTileOrUndefined(hex.neighbor((corner + 2) % 6))?.hex.getId()
        if (across === undefined || across > hexId) continue
        const shared = tiles.get(across)?.edge.get((corner + 3) % 6)
        if (!shared) continue
        for (const color of colors) shared.add(color)
        edge.delete(corner)
      }
    }
    // In tile order, so where lines meet at a corner the one on top doesn't
    // depend on the order the units were placed in.
    return new Map([...tiles].sort(([a], [b]) => a - b))
  })
}
