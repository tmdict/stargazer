/**
 * Shared helpers for skill tests: direct tile placement (bypassing placement
 * rules, since targeting only reads characterId/team), minimal SkillContext
 * construction, and a snapshot of everything a manager holds.
 */

import { getAllAvailableTilesForTeam, setMaxTeamSize } from '@/lib/characters/character'
import { executePlaceCharacter } from '@/lib/characters/place'
import { Grid } from '@/lib/grid'
import {
  getCharacterSkill,
  SkillManager,
  type SkillBadge,
  type SkillContext,
  type SkillLookups,
} from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'

// For skills that read no data-store fact; spread it to answer the one a test needs.
export const NO_LOOKUPS: SkillLookups = {
  factionOf: () => undefined,
  classOf: () => undefined,
  isMelee: () => false,
  seasonalTargeting: () => false,
  opensWith: () => [],
}

export const ID_LOOKUPS: SkillLookups = {
  ...NO_LOOKUPS,
  factionOf: (id) => ['lightbearer', 'wilder', 'graveborn', 'mauler'][id % 4],
  classOf: (id) => ['tank', 'mage', 'warrior', 'support'][id % 4],
  isMelee: (id) => id % 2 === 0,
}

// Units with no skill of their own, for a board that needs enemies on it.
export const ENEMY_SEEDS = [9001, 9002, 9004]

// Spreads the enemy seeds across the enemy side, and says whether every one
// was placed.
export function seedEnemies(grid: Grid, sm: SkillManager): boolean {
  const tiles = getAllAvailableTilesForTeam(grid, Team.ENEMY)
  return ENEMY_SEEDS.map((id, i) => {
    const tile = tiles[Math.floor((i * (tiles.length - 1)) / (ENEMY_SEEDS.length - 1))]!
    return executePlaceCharacter(grid, sm, tile.hex.getId(), id, Team.ENEMY)
  }).every(Boolean)
}

const HERO_TILE = 9
const ALLY_TILES = Array.from({ length: 17 }, (_, i) => i + 4).filter((id) => id !== HERO_TILE)
const ENEMY_TILES = Array.from({ length: 20 }, (_, i) => i + 26)

// A hero with a drawn skill, active among allies and enemies who fill both
// sides. Tiles 1 to 3 stay free for the heroes who bring a companion, on a
// team with room for one.
export function activeOnFullBoard(heroId: number): { grid: Grid; skillManager: SkillManager } {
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
  return { grid, skillManager }
}

export interface ManagerSnapshot {
  targets: [string, unknown][]
  images: [string, string][]
  tileColors: [number, string[]][]
  tileFills: [number, string[]][]
  lineCount: number
  badges: SkillBadge[]
}

export const skillSnapshot = (sm: SkillManager): ManagerSnapshot => ({
  targets: [...sm.getAllSkillTargets().entries()],
  images: [...sm.getImageModifiersByCharacterAndTeam().entries()],
  tileColors: [...sm.getTileColorModifiers().entries()].map(([hex, colors]) => [hex, [...colors]]),
  tileFills: [...sm.getTileFillModifiers().entries()].map(([hex, colors]) => [hex, [...colors]]),
  lineCount: sm.getSkillLines().length,
  badges: sm.getSkillBadges(),
})

export function placeOnTile(grid: Grid, hexId: number, characterId: number, team: Team): void {
  const tile = grid.getTileById(hexId)
  tile.characterId = characterId
  tile.team = team
}

export function removeFromTile(grid: Grid, hexId: number): void {
  const tile = grid.getTileById(hexId)
  tile.characterId = undefined
  tile.team = undefined
}

export function makeSkillContext(
  grid: Grid,
  hexId: number,
  team: Team,
  characterId: number,
): SkillContext {
  return {
    grid,
    hexId,
    team,
    characterId,
    skillManager: new SkillManager(NO_LOOKUPS),
    lookups: NO_LOOKUPS,
  }
}
