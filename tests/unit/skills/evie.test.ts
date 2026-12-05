import { beforeEach, describe, expect, it } from 'vitest'

import { Grid } from '@/lib/grid'
import { getCharacterSkill, SkillManager, type SkillContext } from '@/lib/skills/skill'
import { State } from '@/lib/types/state'
import { Team } from '@/lib/types/team'
import { EVIE } from '../fixtures/characters'
import { NO_LOOKUPS, placeOnTile } from '../fixtures/skills'

// Evie on 16 mirrors to enemy tile 30; the symmetrical tile and its neighbours
// span enemy-zone tiles 30, 33, 34, 37 and middle (non-enemy) tiles 23, 26, 27.
const EVIE_HEX = 16

describe('evie symmetrical enemy-tile highlight', () => {
  let grid: Grid
  let skillManager: SkillManager

  const ctx = (): SkillContext => ({
    grid,
    hexId: EVIE_HEX,
    team: Team.ALLY,
    characterId: EVIE,
    skillManager,
    lookups: NO_LOOKUPS,
  })

  const evie = () => getCharacterSkill(EVIE)!

  beforeEach(() => {
    grid = new Grid()
    skillManager = new SkillManager(NO_LOOKUPS)
    placeOnTile(grid, EVIE_HEX, EVIE, Team.ALLY)
  })

  it('marks the enemy-zone cells (occupied or not) and only dashes the middle cells', () => {
    // Occupy one enemy cell to confirm only the zone matters, not occupancy.
    grid.getTileById(30).state = State.OCCUPIED_ENEMY
    placeOnTile(grid, 30, 200, Team.ENEMY)

    evie().onActivate(ctx())

    const sorted = (ids: number[]) => [...new Set(ids)].sort((a, b) => a - b)
    expect(sorted(skillManager.getMarkedTiles(EVIE, Team.ALLY))).toEqual([30, 33, 34, 37])
    const lines = skillManager.getSkillLines()
    expect(lines.every((line) => line.edge)).toBe(true)
    expect(sorted(lines.map((line) => line.fromHexId))).toEqual([23, 26, 27])
  })

  it('still targets the rearmost ally (base skill preserved under withEffects)', () => {
    placeOnTile(grid, 1, 200, Team.ALLY)

    evie().onActivate(ctx())

    const target = skillManager.getSkillTarget(EVIE, Team.ALLY)
    expect(target?.targetHexId).toBe(1)
    expect(target?.metadata?.arrows?.some((a) => a.type === 'ally')).toBe(true)
  })
})
