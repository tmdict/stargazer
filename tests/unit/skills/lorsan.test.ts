import { expect, it } from 'vitest'

import { Grid } from '@/lib/grid'
import { getCharacterSkill, SkillManager } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'
import { NO_LOOKUPS, placeOnTile } from '../fixtures/skills'

const LORSAN = 67

// The nearest end of his chain, then the farthest.
function chain(team: Team, hexId: number, enemies: number[]): number[] {
  const grid = new Grid()
  const skillManager = new SkillManager(NO_LOOKUPS)
  placeOnTile(grid, hexId, LORSAN, team)
  const opposing = team === Team.ALLY ? Team.ENEMY : Team.ALLY
  enemies.forEach((tile, i) => placeOnTile(grid, tile, i + 1, opposing))
  const ctx = { grid, hexId, team, characterId: LORSAN, skillManager, lookups: NO_LOOKUPS }
  getCharacterSkill(LORSAN)!.onActivate(ctx)
  const arrows = skillManager.getSkillTarget(LORSAN, team)?.metadata?.arrows ?? []
  return arrows.map((arrow) => arrow.toHexId)
}

it('links the nearest and the farthest enemy, the frontmost of any equally far', () => {
  expect(chain(Team.ALLY, 9, [33, 37, 38, 44, 45])).toEqual([33, 44])
  expect(chain(Team.ENEMY, 37, [1, 3, 8, 9, 13])).toEqual([13, 3])
})

it('links the rearmost and the frontmost enemy when all are equally far', () => {
  expect(chain(Team.ALLY, 9, [36, 39, 42])).toEqual([42, 36])
  expect(chain(Team.ENEMY, 37, [4, 8, 10])).toEqual([4, 10])
})

it('links nobody when there is one enemy', () => {
  expect(chain(Team.ALLY, 9, [37])).toEqual([])
})
