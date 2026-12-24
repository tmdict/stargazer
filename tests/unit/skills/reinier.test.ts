import { beforeEach, describe, expect, it } from 'vitest'

import { getOpposingTeam } from '@/lib/characters/character'
import { Grid } from '@/lib/grid'
import { getCharacterSkill, SkillManager, type SkillContext } from '@/lib/skills/skill'
import { getSymmetricalHexId } from '@/lib/skills/utils/symmetry'
import { Team } from '@/lib/types/team'
import { NO_LOOKUPS, placeOnTile } from '../fixtures/skills'

const REINIER = 31
const REINIER_HEX = 23
const ALLY_HEX = 16 // adjacent to cell 23

describe('reinier tile highlighting', () => {
  let grid: Grid
  let skillManager: SkillManager
  let enemyHex: number

  const ctx = (): SkillContext => ({
    grid,
    hexId: REINIER_HEX,
    team: Team.ALLY,
    characterId: REINIER,
    skillManager,
    lookups: NO_LOOKUPS,
  })

  const reinier = () => getCharacterSkill(REINIER)!

  beforeEach(() => {
    grid = new Grid()
    skillManager = new SkillManager(NO_LOOKUPS)
    enemyHex = getSymmetricalHexId(grid, ALLY_HEX)!
    placeOnTile(grid, REINIER_HEX, REINIER, Team.ALLY)
    placeOnTile(grid, ALLY_HEX, 100, Team.ALLY)
  })

  it('highlights the ally and its symmetrical enemy tile when a valid pair exists', () => {
    placeOnTile(grid, enemyHex, 200, Team.ENEMY)

    reinier().onActivate(ctx())

    const allyBorder = skillManager.getTileColorModifiers().get(ALLY_HEX)
    expect(allyBorder).toHaveLength(1)
    expect(skillManager.getTileColorModifiers().get(enemyHex)).toEqual(allyBorder)
  })

  // Guards a bug: the enemy order was not the ally one turned 180 degrees.
  it.each([
    { team: Team.ALLY, order: [3, 4, 2, 1, 5, 0] },
    { team: Team.ENEMY, order: [0, 1, 5, 4, 2, 3] },
  ])('takes the neighbours in the order of team $team', ({ team, order }) => {
    const board = new Grid()
    // Off the mirror line, so that no neighbour is another one's symmetrical tile.
    const hexId = 9
    const centre = board.getHexById(hexId)
    const neighbours = order.map((position) => board.getTile(centre.neighbor(position)).hex.getId())
    placeOnTile(board, hexId, REINIER, team)
    for (const allyHex of neighbours) {
      placeOnTile(board, allyHex, 100 + allyHex, team)
      placeOnTile(board, getSymmetricalHexId(board, allyHex)!, 200 + allyHex, getOpposingTeam(team))
    }

    const taken = neighbours.map(() => {
      reinier().onActivate({ ...ctx(), grid: board, hexId, team })
      const allyHex = skillManager.getSkillTarget(REINIER, team)!.targetHexId!
      delete board.getTileById(allyHex).characterId
      return allyHex
    })

    expect(taken).toEqual(neighbours)
  })
})
