import { createPinia, setActivePinia } from 'pinia'
import { expect, it } from 'vitest'

import { getTeamFromTileState } from '@/lib/types/state'
import { Team } from '@/lib/types/team'
import { useGrids } from '@/stores/grids'
import { visibleHexAt } from '@/utils/gridScreenPosition'

// A hero dropped on the empty page over the hidden half landed on the enemy side.
it('finds a tile by its place on the board, but never one the Team toggle hides', () => {
  setActivePinia(createPinia())
  const grids = useGrids()
  const ctx = grids.active!
  const found = () =>
    ctx.grid.getAllTiles().flatMap(({ hex, state }) => {
      const { x, y } = ctx.layout.hexToPixel(hex)
      const { x: size } = ctx.layout.size
      const at = visibleHexAt(ctx, { x: x + size * 0.6, y: y - size * 0.3 })
      return at === null ? [] : [{ at, id: hex.getId(), team: getTeamFromTileState(state) }]
    })
  expect(found()).toHaveLength(ctx.grid.keys().length)
  expect(found().every(({ at, id }) => at === id)).toBe(true)

  grids.teamView = true
  expect(new Set(found().map(({ team }) => team))).toEqual(new Set([Team.ALLY]))
})
