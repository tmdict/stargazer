import { beforeEach, describe, expect, it } from 'vitest'

import { Grid } from '@/lib/grid'
import { rowScan, ScanDirection, spiralSearchFromTile } from '@/lib/skills/utils/ring'
import { Team } from '@/lib/types/team'
import { TARGETING_ARENA, TARGETING_GRID } from '../../fixtures/grid'
import { makeSkillContext, placeOnTile } from '../../fixtures/skills'

describe('spiralSearchFromTile', () => {
  let grid: Grid

  beforeEach(() => {
    grid = new Grid(TARGETING_GRID, TARGETING_ARENA)
    placeOnTile(grid, 3, 100, Team.ALLY)
    placeOnTile(grid, 11, 200, Team.ENEMY)
  })

  it('goes past an empty ring to the next', () => {
    placeOnTile(grid, 5, 101, Team.ALLY)

    const result = spiralSearchFromTile(grid, 7, Team.ALLY, Team.ENEMY)

    // Ring 1 around hex 7 is 8 and 6, both empty; hex 5 is at distance 2.
    expect(result?.targetHexId).toBe(5)
  })

  // Guards a bug: an enemy caster walked counter-clockwise and reached the
  // bottom-left tile last.
  it.each([
    { caster: Team.ALLY, order: [0, 1, 2, 3, 4, 5] },
    { caster: Team.ENEMY, order: [3, 4, 5, 0, 1, 2] },
  ])('walks a ring clockwise from the start of team $caster', ({ caster, order }) => {
    const board = new Grid()
    const centre = board.getHexById(23)
    const ring = order.map((direction) => board.getTile(centre.neighbor(direction)).hex.getId())
    for (const hexId of ring) placeOnTile(board, hexId, 100 + hexId, Team.ALLY)

    const walked = ring.map(() => {
      const hexId = spiralSearchFromTile(board, 23, Team.ALLY, caster)!.targetHexId!
      delete board.getTileById(hexId).characterId
      return hexId
    })

    expect(walked).toEqual(ring)
  })
})

describe('rowScan (diagonal-row scan)', () => {
  // Caster on tile 9 of the real arena. Its six neighbours span diagonal rows
  // (q - r): -6 {4}, -5 {6,7}, -3 {12,13}, -2 {16}. For an ally, REARMOST rows run
  // back-to-front (ascending diagonal); tile 1 sits one ring further out (dist 2).
  let grid: Grid
  const ally = () => makeSkillContext(grid, 9, Team.ALLY, 300)
  const enemy = () => makeSkillContext(grid, 9, Team.ENEMY, 300)

  const REAR = ScanDirection.REARMOST
  const FRONT = ScanDirection.FRONTMOST

  beforeEach(() => {
    grid = new Grid()
  })

  it('rowDirection chooses which diagonal row is reached first', () => {
    placeOnTile(grid, 4, 101, Team.ALLY) // diagonal row -6 (rear)
    placeOnTile(grid, 16, 102, Team.ALLY) // diagonal row -2 (front)

    expect(
      rowScan(ally(), { team: Team.ALLY, rowDirection: REAR, withinRowDirection: FRONT })
        ?.targetHexId,
    ).toBe(4)
    expect(
      rowScan(ally(), { team: Team.ALLY, rowDirection: FRONT, withinRowDirection: FRONT })
        ?.targetHexId,
    ).toBe(16)
  })

  it('mirrors the within-row order for an enemy caster', () => {
    placeOnTile(grid, 6, 201, Team.ENEMY)
    placeOnTile(grid, 7, 202, Team.ENEMY)

    expect(
      rowScan(enemy(), { team: Team.ENEMY, rowDirection: REAR, withinRowDirection: REAR })
        ?.targetHexId,
    ).toBe(7)
    expect(
      rowScan(enemy(), { team: Team.ENEMY, rowDirection: REAR, withinRowDirection: FRONT })
        ?.targetHexId,
    ).toBe(6)
  })

  it('mirrors the diagonal-row order for an enemy caster', () => {
    // Different diagonals (unlike 6/7 above), so this pins the row-axis flip:
    // an enemy's rear is the high-diagonal end an ally calls its front.
    placeOnTile(grid, 4, 201, Team.ENEMY) // diagonal row -6: an enemy's front
    placeOnTile(grid, 16, 202, Team.ENEMY) // diagonal row -2: an enemy's rear

    expect(
      rowScan(enemy(), { team: Team.ENEMY, rowDirection: REAR, withinRowDirection: REAR })
        ?.targetHexId,
    ).toBe(16)
    expect(
      rowScan(enemy(), { team: Team.ENEMY, rowDirection: FRONT, withinRowDirection: FRONT })
        ?.targetHexId,
    ).toBe(4)
  })

  it('reaches past the nearest ring unless maxDistance stops it', () => {
    placeOnTile(grid, 1, 101, Team.ALLY) // distance 2
    const scan = { team: Team.ALLY, rowDirection: REAR, withinRowDirection: REAR }

    expect(rowScan(ally(), scan)?.targetHexId).toBe(1)
    expect(rowScan(ally(), { ...scan, maxDistance: 1 })).toBeNull()
  })
})
