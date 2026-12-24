import { describe, expect, it } from 'vitest'

import { Grid } from '@/lib/grid'
import { getCharacterSkill, SkillManager } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'
import { NO_LOOKUPS, placeOnTile } from '../fixtures/skills'

const GREZHUL = 136
const MELEE = 1
const RANGED = 2
const lookups = { ...NO_LOOKUPS, isMelee: (id: number) => id === MELEE }

// Tile 9's neighbours from front to back are 16, 13, 12, 6, 5 and 4.
describe('grezhul dread shield', () => {
  it.each<[string, Record<number, number>, number | undefined]>([
    ['the frontmost melee ally', { 4: MELEE, 12: MELEE }, 12],
    ['a melee ally behind a ranged one', { 16: RANGED, 4: MELEE }, 4],
    ['nobody when the melee ally is 2 tiles away', { 16: RANGED, 1: MELEE }, undefined],
  ])('goes to %s', (_, allies, expected) => {
    const grid = new Grid()
    const skillManager = new SkillManager(lookups)
    placeOnTile(grid, 9, GREZHUL, Team.ALLY)
    for (const [hexId, unitId] of Object.entries(allies)) {
      placeOnTile(grid, Number(hexId), unitId, Team.ALLY)
    }
    getCharacterSkill(GREZHUL)!.onActivate({
      grid,
      hexId: 9,
      team: Team.ALLY,
      characterId: GREZHUL,
      skillManager,
      lookups,
    })
    expect(skillManager.getSkillTarget(GREZHUL, Team.ALLY)?.targetHexId ?? undefined).toBe(expected)
  })
})
