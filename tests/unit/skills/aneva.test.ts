import { beforeEach, describe, expect, it } from 'vitest'

import { Grid } from '@/lib/grid'
import { getCharacterSkill, SkillManager } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'
import { NO_LOOKUPS, placeOnTile } from '../fixtures/skills'

// Aneva (133) executes the enemy unit closest to her mirrored position when a
// battle starts. From tile 4 that position is tile 42, whose neighbours on the
// enemy side are 37, 39, 40, 44 and 45.
const ANEVA = 133

describe('aneva (mirrored position)', () => {
  let grid: Grid
  let skillManager: SkillManager

  beforeEach(() => {
    grid = new Grid()
    skillManager = new SkillManager(NO_LOOKUPS)
  })

  const target = (hexId: number, team: Team) => {
    placeOnTile(grid, hexId, ANEVA, team)
    getCharacterSkill(ANEVA)!.onActivate({
      grid,
      hexId,
      team,
      characterId: ANEVA,
      skillManager,
      lookups: NO_LOOKUPS,
    })
    return skillManager.getSkillTarget(ANEVA, team)?.targetHexId
  }

  const place = (team: Team, ...hexIds: number[]) =>
    hexIds.forEach((hexId, i) => placeOnTile(grid, hexId, 200 + i, team))

  it.each([
    { heroes: [42, 45], hit: 42, when: 'the hero on her mirror tile' },
    { heroes: [37, 43], hit: 37, when: 'the closer hero, though another stands further back' },
    { heroes: [44, 45], hit: 45, when: 'the rearmost of two equally close in one row' },
    { heroes: [37, 45], hit: 45, when: 'the rearmost of two equally close in different rows' },
  ])('takes $when', ({ heroes, hit }) => {
    place(Team.ENEMY, ...heroes)
    expect(target(4, Team.ALLY)).toBe(hit)
  })

  it('turns with the enemy team, whose back is the low tiles', () => {
    place(Team.ALLY, 1, 2)
    expect(target(42, Team.ENEMY)).toBe(1)
  })
})
