import { beforeEach, describe, expect, it } from 'vitest'

import { Grid } from '@/lib/grid'
import {
  findAdjacentPriorityTarget,
  findUnitBehind,
  findUnitInFront,
} from '@/lib/skills/utils/targeting'
import { Team } from '@/lib/types/team'
import { makeSkillContext, placeOnTile } from '../../fixtures/skills'

const CASTER = 500

describe('findUnitBehind', () => {
  it('targets a same-team unit on the tile directly behind, the other way for an enemy', () => {
    const grid = new Grid()
    placeOnTile(grid, 23, CASTER, Team.ALLY)
    placeOnTile(grid, 16, 100, Team.ALLY)
    expect(findUnitBehind(makeSkillContext(grid, 23, Team.ALLY, CASTER))).toEqual({
      targetHexId: 16,
      targetCharacterId: 100,
    })

    const board = new Grid()
    placeOnTile(board, 23, CASTER, Team.ENEMY)
    placeOnTile(board, 30, 200, Team.ENEMY)
    expect(findUnitBehind(makeSkillContext(board, 23, Team.ENEMY, CASTER))?.targetHexId).toBe(30)

    // A unit of the other team there is no target.
    placeOnTile(board, 30, 100, Team.ALLY)
    expect(findUnitBehind(makeSkillContext(board, 23, Team.ENEMY, CASTER))).toBeNull()
  })

  // Hex 4 keeps a bottom-right neighbour (1), but its true behind tile lies
  // outside the board; no neighbour substitutes.
  it.each([
    [4, Team.ALLY],
    [42, Team.ENEMY],
  ])('finds nothing behind %i when that tile is off the board', (hexId, team) => {
    const board = new Grid()
    placeOnTile(board, hexId, CASTER, team)
    for (let direction = 0; direction < 6; direction++) {
      const tile = board.getTileOrUndefined(board.getHexById(hexId).neighbor(direction))
      if (tile) placeOnTile(board, tile.hex.getId(), 100 + direction, team)
    }
    expect(findUnitBehind(makeSkillContext(board, hexId, team, CASTER))).toBeNull()
  })
})

describe('findUnitInFront', () => {
  it('looks the other way for an enemy', () => {
    const board = new Grid()
    placeOnTile(board, 23, CASTER, Team.ENEMY)
    placeOnTile(board, 16, 200, Team.ENEMY)
    expect(findUnitInFront(makeSkillContext(board, 23, Team.ENEMY, CASTER))?.targetHexId).toBe(16)
  })
})

describe('findAdjacentPriorityTarget', () => {
  let grid: Grid

  beforeEach(() => {
    grid = new Grid()
  })

  describe('behind (default)', () => {
    it("mirrors for the enemy team (hex 23: priority 30 > 26 > 27), passing over the other team's units", () => {
      placeOnTile(grid, 23, CASTER, Team.ENEMY)
      placeOnTile(grid, 30, 100, Team.ALLY)
      placeOnTile(grid, 26, 200, Team.ENEMY)
      placeOnTile(grid, 27, 201, Team.ENEMY)
      expect(
        findAdjacentPriorityTarget(makeSkillContext(grid, 23, Team.ENEMY, CASTER))?.targetHexId,
      ).toBe(26)
    })

    // Hex 4's straight-behind tile is off the board (the back row only has
    // hexes 1 and 3), so the left neighbour outranks the bottom-right one.
    it('skips the off-board behind tile: left neighbour over the diagonal at hex 4', () => {
      placeOnTile(grid, 4, CASTER, Team.ALLY)
      placeOnTile(grid, 2, 100, Team.ALLY)
      placeOnTile(grid, 1, 101, Team.ALLY)
      expect(
        findAdjacentPriorityTarget(makeSkillContext(grid, 4, Team.ALLY, CASTER))?.targetHexId,
      ).toBe(2)

      const onlyDiagonal = new Grid()
      placeOnTile(onlyDiagonal, 4, CASTER, Team.ALLY)
      placeOnTile(onlyDiagonal, 1, 101, Team.ALLY)
      expect(
        findAdjacentPriorityTarget(makeSkillContext(onlyDiagonal, 4, Team.ALLY, CASTER))
          ?.targetHexId,
      ).toBe(1)
    })
  })
})
