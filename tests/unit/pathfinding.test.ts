import { beforeEach, describe, expect, it } from 'vitest'

import { Grid } from '@/lib/grid'
import type { Hex } from '@/lib/hex'
import { findClosestTarget, getClosestTargetMap } from '@/lib/pathfinding'
import { State } from '@/lib/types/state'
import { Team } from '@/lib/types/team'

// Around tile 9 on the full board: 16 is the only tile next to both 9 and 23,
// and 13 is next to both 9 and 20. From 16, tiles 26, 27 and 30 are all two moves
// away, and 30 is the furthest in a straight line.
const AROUND_9 = [4, 6, 7, 12, 13, 16]

const DUMMY = 600

describe('pathfinding', () => {
  let grid: Grid
  const getTile = (hex: Hex) => grid.getTileOrUndefined(hex)

  beforeEach(() => {
    grid = new Grid()
  })

  const opposing = (team: Team) => (team === Team.ALLY ? Team.ENEMY : Team.ALLY)

  const occupy = (hexId: number, team: Team) => {
    const tile = grid.getTileById(hexId)
    tile.team = team
    tile.characterId = DUMMY
    return tile
  }

  const closest = (from: number, targets: number[], { range = 1, team = Team.ALLY } = {}) =>
    findClosestTarget(
      occupy(from, team),
      targets.map((hexId) => occupy(hexId, opposing(team))),
      range,
      getTile,
    )

  describe('findClosestTarget', () => {
    it('picks the straight-line nearest of the targets in range from the start', () => {
      expect(closest(16, [27, 30], { range: 2 })).toBe(27)
    })

    it('settles a full tie by hex id, the other way round for each team', () => {
      expect(closest(16, [26, 27], { range: 2 })).toBe(27)
      expect(closest(16, [26, 27], { range: 2, team: Team.ENEMY })).toBe(26)
    })

    it('settles equal walks by hex id too, whatever the straight-line distance', () => {
      expect(closest(16, [27, 30])).toBe(30)
      expect(closest(9, [20, 23], { team: Team.ENEMY })).toBe(20)
    })

    it('walks round the other units', () => {
      occupy(16, Team.ALLY)
      expect(closest(9, [20, 23])).toBe(20)
    })

    it('crosses a breakable wall only when there is no way round', () => {
      grid.getTileById(16).state = State.BLOCKED_BREAKABLE
      expect(closest(9, [20, 23])).toBe(20)

      for (const hexId of AROUND_9) {
        if (hexId !== 16) grid.getTileById(hexId).state = State.BLOCKED
      }
      expect(closest(9, [20, 23])).toBe(23)
    })

    it('breaks a wall before it looks past the units around it', () => {
      for (const hexId of AROUND_9) if (hexId !== 13) occupy(hexId, Team.ALLY)
      grid.getTileById(13).state = State.BLOCKED_BREAKABLE
      expect(closest(9, [20, 23])).toBe(20)
    })

    it('gives a unit its own team closes in the target it has without them', () => {
      for (const hexId of AROUND_9) occupy(hexId, Team.ALLY)
      expect(closest(9, [20, 23])).toBe(23)
    })
  })

  describe('getClosestTargetMap', () => {
    it('consults custom ranges instead of the default melee range', () => {
      const tiles = [occupy(16, Team.ALLY), occupy(27, Team.ENEMY), occupy(30, Team.ENEMY)]
      const mapWith = (ranges?: Map<number, number>) =>
        getClosestTargetMap(tiles, Team.ALLY, Team.ENEMY, getTile, ranges)

      expect(mapWith().get(16)).toBe(30)
      expect(mapWith(new Map([[DUMMY, 2]])).get(16)).toBe(27)
    })
  })
})
