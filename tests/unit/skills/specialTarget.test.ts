import { describe, expect, it } from 'vitest'

import { loadCharacters } from '@/lib/dataLoader'
import { getCharacterSkill } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'
import { activeOnFullBoard } from '../fixtures/skills'

// The Special Target tag is kept by hand in each hero's file. It belongs to the
// heroes whose skill goes to a particular unit chosen by where units stand,
// which a board draws as an arrow, a highlighted unit or a badge on a unit.
function pointsAtUnit(heroId: number): boolean {
  const { skillManager } = activeOnFullBoard(heroId)
  return (
    skillManager.getSkillTarget(heroId, Team.ALLY) !== undefined ||
    skillManager.getSkillBadges().length > 0
  )
}

describe('the Special Target tag', () => {
  const drawn = loadCharacters().filter((hero) => getCharacterSkill(hero.id))

  it.each(drawn.map((hero) => [hero.name, hero] as const))(
    '%s carries it when its skill goes to a unit, and not otherwise',
    (_name, hero) => {
      expect(Object.hasOwn(hero.tags, 'special-target')).toBe(pointsAtUnit(hero.id))
    },
  )
})
