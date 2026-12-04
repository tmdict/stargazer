import { describe, expect, it } from 'vitest'

import { setMaxTeamSize } from '@/lib/characters/character'
import { loadCharacters } from '@/lib/dataLoader'
import { Grid } from '@/lib/grid'
import { getCharacterSkill, SkillManager } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'
import { ID_LOOKUPS, placeOnTile } from '../fixtures/skills'

// The Special Target tag is kept by hand in each hero's file. It belongs to the
// heroes whose skill goes to a particular unit chosen by where units stand,
// which a board draws as an arrow, a highlighted unit or a badge on a unit.
// Tiles 1 to 3 stay free for the heroes who bring a companion, on a team with
// room for one.
const HERO_TILE = 9
const ALLY_TILES = Array.from({ length: 17 }, (_, i) => i + 4).filter((id) => id !== HERO_TILE)
const ENEMY_TILES = Array.from({ length: 20 }, (_, i) => i + 26)

function pointsAtUnit(heroId: number): boolean {
  const grid = new Grid()
  const skillManager = new SkillManager(ID_LOOKUPS)
  // The hero's neighbours take the first ids, so every class stands next to it.
  const near = grid
    .getHexById(HERO_TILE)
    .getNeighbors()
    .flatMap((hex) => grid.getTileOrUndefined(hex)?.hex.getId() ?? [])
  const allies = [...near, ...ALLY_TILES.filter((hexId) => !near.includes(hexId))]
  allies.forEach((hexId, i) => placeOnTile(grid, hexId, 200 + i, Team.ALLY))
  ENEMY_TILES.forEach((hexId, i) => placeOnTile(grid, hexId, 300 + i, Team.ENEMY))
  placeOnTile(grid, HERO_TILE, heroId, Team.ALLY)
  setMaxTeamSize(grid, Team.ALLY, allies.length + 1)
  getCharacterSkill(heroId)!.onActivate?.({
    grid,
    hexId: HERO_TILE,
    team: Team.ALLY,
    characterId: heroId,
    skillManager,
    lookups: ID_LOOKUPS,
  })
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
