import { beforeEach, describe, expect, it } from 'vitest'

import { Grid } from '@/lib/grid'
import { getCharacterSkill, SkillManager } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'
import { NO_LOOKUPS, placeOnTile } from '../fixtures/skills'

// Thane (132, Duelist's Gambit) duels the rearmost enemy unit in his own lane,
// then in the lane to his left, then in the lane to his right. Lanes by tile:
// s = 1 holds 2, 7, 13 ... 34, 40, 45; s = 0 holds 4, 9, 16 ... 30, 37, 42;
// s = -1 holds 1, 6, 12 ... 33, 39, 44.
const THANE = 132

describe("thane (Duelist's Gambit)", () => {
  let grid: Grid
  let skillManager: SkillManager

  beforeEach(() => {
    grid = new Grid()
    skillManager = new SkillManager(NO_LOOKUPS)
  })

  const activate = (hexId: number, team: Team) => {
    placeOnTile(grid, hexId, THANE, team)
    getCharacterSkill(THANE)!.onActivate({
      grid,
      hexId,
      team,
      characterId: THANE,
      skillManager,
      lookups: NO_LOOKUPS,
    })
  }

  const duels = (team: Team) =>
    (skillManager.getSkillTarget(THANE, team)?.metadata?.arrows ?? []).map((a) => a.toHexId)

  it('duels the rearmost unit of his lane, then of the lanes to his left and right', () => {
    for (const [i, hexId] of [37, 42, 40, 33, 44, 43].entries()) {
      placeOnTile(grid, hexId, 200 + i, Team.ENEMY)
    }
    activate(4, Team.ALLY)

    expect(duels(Team.ALLY)).toEqual([42, 40, 44])
  })

  it('turns with the enemy team, whose back is the low tiles', () => {
    for (const [i, hexId] of [4, 9, 6, 12, 13].entries()) {
      placeOnTile(grid, hexId, 100 + i, Team.ALLY)
    }
    activate(42, Team.ENEMY)

    expect(duels(Team.ENEMY)).toEqual([4, 6, 13])
  })

  it('keeps his three lanes as its zone, and draws no arrow to an empty lane', () => {
    placeOnTile(grid, 40, 200, Team.ENEMY)
    activate(4, Team.ALLY)

    expect(duels(Team.ALLY)).toEqual([40])
    const lanes = grid
      .getAllTiles()
      .filter((tile) => Math.abs(tile.hex.s) <= 1)
      .map((tile) => tile.hex.getId())
    expect(skillManager.getMarkedTiles(THANE, Team.ALLY).sort()).toEqual(lanes.sort())
  })
})
