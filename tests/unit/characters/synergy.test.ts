import { beforeEach, describe, expect, it } from 'vitest'

import {
  canPlaceCharacterOnTeam,
  findTeamSynergyHex,
  isCompanionId,
  resolvePlacement,
  synergySlotFree,
} from '@/lib/characters/character'
import { getMainCharacterId } from '@/lib/characters/companion'
import { executeMoveCharacter } from '@/lib/characters/move'
import { isPhantimalId, toPhantimalId } from '@/lib/characters/phantimal'
import { executePlaceCharacter, resolveReplacement } from '@/lib/characters/place'
import { executeSwapCharacters } from '@/lib/characters/swap'
import { isSynergyHeroId, toSynergyId } from '@/lib/characters/synergy'
import { decomposeUnitId } from '@/lib/characters/unitBand'
import { COMPANION_ID_OFFSET } from '@/lib/characters/unitIds'
import { Grid } from '@/lib/grid'
import { SkillManager } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'
import { PHRAESTO } from '../fixtures/characters'
import { TARGETING_ARENA, TARGETING_GRID } from '../fixtures/grid'
import { NO_LOOKUPS } from '../fixtures/skills'

// Skill-less hero ids so placement exercises only the band rules.
const HEROES = [601, 602, 603, 604, 605]

const fillAllyTeam = (grid: Grid, sm: SkillManager): void => {
  HEROES.forEach((id, i) => {
    expect(executePlaceCharacter(grid, sm, i + 1, id, Team.ALLY)).toBe(true)
  })
}

describe('synergy id namespace', () => {
  it('decomposes the mirrored band', () => {
    expect(decomposeUnitId(50)).toEqual({ synergy: false, localId: 50 })
    expect(decomposeUnitId(200050)).toEqual({ synergy: true, localId: 50 })
    expect(decomposeUnitId(210050)).toEqual({ synergy: true, localId: 10050 })
  })

  it('tells the slot occupant, phantimals and companions of either band apart', () => {
    const ids = [50, 20089, 100005, 200050, 210050]
    expect(ids.filter(isSynergyHeroId)).toEqual([200050])
    expect(ids.filter(isPhantimalId)).toEqual([100005])
    expect(ids.filter(isCompanionId)).toEqual([20089, 210050])
    expect(getMainCharacterId(20089)).toBe(89)
    expect(getMainCharacterId(210050)).toBe(200050)
    expect(getMainCharacterId(200050)).toBe(200050)
  })
})

describe('synergy placement rules', () => {
  let grid: Grid
  let sm: SkillManager

  beforeEach(() => {
    grid = new Grid(TARGETING_GRID, TARGETING_ARENA)
    sm = new SkillManager(NO_LOOKUPS)
  })

  it('the slot is capped at one per team, independently per team', () => {
    expect(executePlaceCharacter(grid, sm, 1, toSynergyId(601), Team.ALLY)).toBe(true)
    expect(findTeamSynergyHex(grid, Team.ALLY)).toBe(1)
    expect(synergySlotFree(grid, Team.ALLY)).toBe(false)
    expect(canPlaceCharacterOnTeam(grid, toSynergyId(602), Team.ALLY)).toBe(false)
    expect(canPlaceCharacterOnTeam(grid, toSynergyId(602), Team.ENEMY)).toBe(true)
  })
})

describe('resolvePlacement', () => {
  let grid: Grid
  let sm: SkillManager

  beforeEach(() => {
    grid = new Grid(TARGETING_GRID, TARGETING_ARENA)
    sm = new SkillManager(NO_LOOKUPS)
  })

  it('falls back to the synergy id only when the affordance is on and the slot is free', () => {
    expect(executePlaceCharacter(grid, sm, 1, 601, Team.ALLY)).toBe(true)
    expect(resolvePlacement(grid, 601, Team.ALLY, true)).toBe(toSynergyId(601))
    expect(resolvePlacement(grid, 601, Team.ALLY, false)).toBe(null)

    expect(executePlaceCharacter(grid, sm, 2, toSynergyId(602), Team.ALLY)).toBe(true)
    expect(resolvePlacement(grid, 601, Team.ALLY, true)).toBe(null)
  })
})

describe('resolveReplacement', () => {
  let grid: Grid
  let sm: SkillManager

  beforeEach(() => {
    grid = new Grid(TARGETING_GRID, TARGETING_ARENA)
    sm = new SkillManager(NO_LOOKUPS)
  })

  it('vacating the synergy hero frees the assist slot but no capacity', () => {
    fillAllyTeam(grid, sm)
    expect(executePlaceCharacter(grid, sm, 6, toSynergyId(606), Team.ALLY)).toBe(true)
    expect(resolveReplacement(grid, 607, Team.ALLY, 6, true)).toBe(toSynergyId(607))
    expect(resolveReplacement(grid, 607, Team.ALLY, 6, false)).toBe(null)
  })

  it('vacating a phantimal frees nothing', () => {
    fillAllyTeam(grid, sm)
    expect(executePlaceCharacter(grid, sm, 6, toPhantimalId(1), Team.ALLY)).toBe(true)
    expect(resolveReplacement(grid, 606, Team.ALLY, 6, true)).toBe(toSynergyId(606))
    expect(resolveReplacement(grid, 606, Team.ALLY, 6, false)).toBe(null)
  })

  it('a duplicate replacing another hero resolves to the synergy copy', () => {
    expect(executePlaceCharacter(grid, sm, 1, 601, Team.ALLY)).toBe(true)
    expect(executePlaceCharacter(grid, sm, 2, 602, Team.ALLY)).toBe(true)
    expect(resolveReplacement(grid, 601, Team.ALLY, 2, true)).toBe(toSynergyId(601))
    expect(resolveReplacement(grid, 601, Team.ALLY, 2, false)).toBe(null)
  })

  it('a hero dropped onto itself or its companion is a no-op', () => {
    expect(executePlaceCharacter(grid, sm, 1, PHRAESTO, Team.ALLY)).toBe(true)
    const companionHex = grid
      .getAllTiles()
      .find((tile) => tile.characterId === PHRAESTO + COMPANION_ID_OFFSET)!
      .hex.getId()
    expect(resolveReplacement(grid, PHRAESTO, Team.ALLY, 1, true)).toBe(null)
    expect(resolveReplacement(grid, PHRAESTO, Team.ALLY, companionHex, true)).toBe(null)
  })

  it('a hero dropped onto its own synergy copy converts it to the base hero, given room', () => {
    expect(executePlaceCharacter(grid, sm, 6, toSynergyId(606), Team.ALLY)).toBe(true)
    expect(resolveReplacement(grid, 606, Team.ALLY, 6, true)).toBe(606)
    fillAllyTeam(grid, sm)
    expect(resolveReplacement(grid, 606, Team.ALLY, 6, true)).toBe(null)
  })
})

describe('synergy move and swap guards', () => {
  let grid: Grid
  let sm: SkillManager

  beforeEach(() => {
    grid = new Grid(TARGETING_GRID, TARGETING_ARENA)
    sm = new SkillManager(NO_LOOKUPS)
    executePlaceCharacter(grid, sm, 1, toSynergyId(601), Team.ALLY)
  })

  it('moves and swaps within its team but never across', () => {
    expect(executeMoveCharacter(grid, sm, 1, 2, toSynergyId(601))).toBe(true)
    expect(executeMoveCharacter(grid, sm, 2, 9, toSynergyId(601))).toBe(false)

    expect(executePlaceCharacter(grid, sm, 1, 602, Team.ALLY)).toBe(true)
    expect(executePlaceCharacter(grid, sm, 9, 603, Team.ENEMY)).toBe(true)
    expect(executeSwapCharacters(grid, sm, 1, 2)).toBe(true)
    expect(executeSwapCharacters(grid, sm, 1, 9)).toBe(false)
  })
})
