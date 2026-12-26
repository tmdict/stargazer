import { beforeEach, describe, expect, it } from 'vitest'

import { toSynergyId } from '@/lib/characters/synergy'
import { Grid } from '@/lib/grid'
import { getCharacterSkill, SkillManager, type SkillContext } from '@/lib/skills/skill'
import { SKILL_COLORS } from '@/lib/skills/utils/colors'
import { Team } from '@/lib/types/team'
import { NO_LOOKUPS, placeOnTile } from '../fixtures/skills'

const HIMMEL = 112
const HIMMEL_HEX = 9 // neighbors: {4, 6, 7, 12, 13, 16}

// Hand-built class lookup standing in for the data-store resolver.
const CLASS_BY_ID: Record<number, string> = {
  1: 'tank',
  2: 'mage',
  3: 'support',
  4: 'tank', // a second tank and a second mage, for the order
  5: 'warrior', // a class the skill ignores
  6: 'mage',
}
const classOf = (id: number): string | undefined => CLASS_BY_ID[id]

describe('himmel class-trio highlighting', () => {
  let grid: Grid
  let skillManager: SkillManager
  const badged = (hexId: number) =>
    skillManager.getSkillBadges().filter((badge) => badge.hexId === hexId)

  const ctx = (): SkillContext => ({
    grid,
    hexId: HIMMEL_HEX,
    team: Team.ALLY,
    characterId: HIMMEL,
    skillManager,
    lookups: { ...NO_LOOKUPS, classOf },
  })

  const himmel = () => getCharacterSkill(HIMMEL)!

  beforeEach(() => {
    grid = new Grid()
    skillManager = new SkillManager(NO_LOOKUPS)
    placeOnTile(grid, HIMMEL_HEX, HIMMEL, Team.ALLY)
  })

  it.each([
    { className: 'tank', first: 1, second: 4, order: [16, 12, 13, 6, 7, 4] },
    { className: 'mage', first: 2, second: 6, order: [4, 7, 6, 13, 12, 16] },
  ])('takes the $className in the order his note numbers the tiles', (row) => {
    // Every pair of tiles, with the later one placed first.
    for (const [i, better] of row.order.entries()) {
      for (const worse of row.order.slice(i + 1)) {
        grid = new Grid()
        skillManager = new SkillManager(NO_LOOKUPS)
        placeOnTile(grid, HIMMEL_HEX, HIMMEL, Team.ALLY)
        placeOnTile(grid, worse, row.first, Team.ALLY)
        placeOnTile(grid, better, row.second, Team.ALLY)
        const others = row.className === 'tank' ? [2, 3] : [1, 3]
        const free = row.order.filter((tile) => tile !== better && tile !== worse)
        others.forEach((id, n) => placeOnTile(grid, free[n]!, id, Team.ALLY))

        himmel().onActivate(ctx())

        const picked = skillManager.getSkillBadges().find((badge) => badge.icon === row.className)
        expect({ worse, picked: picked?.hexId }).toEqual({ worse, picked: better })
      }
    }
  })

  it('only considers immediately adjacent units (maxDistance 1)', () => {
    placeOnTile(grid, 5, 1, Team.ALLY) // tank two tiles away from Himmel
    placeOnTile(grid, 12, 2, Team.ALLY) // mage, adjacent
    placeOnTile(grid, 6, 3, Team.ALLY) // support, adjacent

    himmel().onActivate(ctx())

    // The only tank is not adjacent, so the trio is incomplete.
    expect(badged(12)).toHaveLength(0)
    expect(badged(6)).toHaveLength(0)
  })

  it('badges a member its synergy copy shares once, until both have left', () => {
    const tank = { hexId: 16, icon: 'tank' as const, color: SKILL_COLORS.blue }
    skillManager.setSkillBadges(HIMMEL, Team.ALLY, [tank])
    skillManager.setSkillBadges(toSynergyId(HIMMEL), Team.ALLY, [tank])
    expect(skillManager.getSkillBadges()).toEqual([tank])

    skillManager.clearSkillBadges(toSynergyId(HIMMEL), Team.ALLY)
    expect(skillManager.getSkillBadges()).toEqual([tank])
    skillManager.clearSkillBadges(HIMMEL, Team.ALLY)
    expect(skillManager.getSkillBadges()).toEqual([])
  })
})
