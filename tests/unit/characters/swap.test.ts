import { beforeEach, describe, expect, it } from 'vitest'

import {
  findCharacterHex,
  getAvailableTeamSize,
  getTilesWithCharacters,
  isCharacterOnTeam,
} from '@/lib/characters/character'
import { toPhantimalId } from '@/lib/characters/phantimal'
import { executePlaceCharacter, performPlace } from '@/lib/characters/place'
import { executeSwapCharacters } from '@/lib/characters/swap'
import { Grid } from '@/lib/grid'
import { SkillManager } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'
import {
  ALLY_A,
  ALLY_B,
  ENEMY_A,
  ENEMY_B,
  EVIE,
  GUNNAR,
  PHRAESTO,
  PHRAESTO_COMPANION,
} from '../fixtures/characters'
import { STANDARD_ARENA, STANDARD_GRID } from '../fixtures/grid'
import { NO_LOOKUPS } from '../fixtures/skills'

// Runs against the real SkillManager and skill registry: the fixture ids have
// no registered skill, and Phraesto drives the cross-team lifecycle tests
// because his companion spawn is observable and throws for real when the
// destination team has no free tile.

describe('swap.ts', () => {
  let grid: Grid
  let skillManager: SkillManager

  beforeEach(() => {
    grid = new Grid(STANDARD_GRID, STANDARD_ARENA)
    skillManager = new SkillManager(NO_LOOKUPS)
  })

  describe('executeSwapCharacters - same team swaps', () => {
    it('should swap two characters within a team', () => {
      // Evie's quill points at her rearmost ally, so its target shows the refresh.
      const quillTarget = () =>
        [...skillManager.getAllSkillTargets().values()][0]?.targetCharacterId
      executePlaceCharacter(grid, skillManager, 3, EVIE, Team.ALLY)
      performPlace(grid, 1, ALLY_A, Team.ALLY)
      performPlace(grid, 2, ALLY_B, Team.ALLY)
      expect(quillTarget()).toBeUndefined()

      const result = executeSwapCharacters(grid, skillManager, 1, 2)

      expect(result).toBe(true)
      expect(grid.getTileById(1).characterId).toBe(ALLY_B)
      expect(grid.getTileById(2).characterId).toBe(ALLY_A)
      expect(grid.getTileById(1).team).toBe(Team.ALLY)
      expect(grid.getTileById(2).team).toBe(Team.ALLY)
      expect(isCharacterOnTeam(grid, ALLY_A, Team.ALLY)).toBe(true)
      expect(isCharacterOnTeam(grid, ALLY_B, Team.ALLY)).toBe(true)
      expect(getAvailableTeamSize(grid, Team.ALLY)).toBe(2)
      expect(quillTarget()).toBe(ALLY_B)

      performPlace(grid, 4, ENEMY_A, Team.ENEMY)
      performPlace(grid, 5, ENEMY_B, Team.ENEMY)
      expect(executeSwapCharacters(grid, skillManager, 4, 5)).toBe(true)
      expect(grid.getTileById(4).characterId).toBe(ENEMY_B)
      expect(grid.getTileById(5).characterId).toBe(ENEMY_A)
      expect(grid.getTileById(4).team).toBe(Team.ENEMY)
      expect(grid.getTileById(5).team).toBe(Team.ENEMY)
    })
  })

  describe('executeSwapCharacters - cross-team swaps with skills', () => {
    it('should relocate both skills when both characters have one', () => {
      executePlaceCharacter(grid, skillManager, 1, PHRAESTO, Team.ALLY)
      executePlaceCharacter(grid, skillManager, 4, GUNNAR, Team.ENEMY)

      const result = executeSwapCharacters(grid, skillManager, 1, 4)

      expect(result).toBe(true)
      expect(skillManager.hasActiveSkill(PHRAESTO, Team.ENEMY)).toBe(true)
      expect(skillManager.hasActiveSkill(GUNNAR, Team.ALLY)).toBe(true)
      expect(skillManager.hasActiveSkill(PHRAESTO, Team.ALLY)).toBe(false)
      expect(skillManager.hasActiveSkill(GUNNAR, Team.ENEMY)).toBe(false)
      // The companion follows its main to the new team
      expect(findCharacterHex(grid, PHRAESTO_COMPANION, Team.ALLY)).toBeNull()
      expect(findCharacterHex(grid, PHRAESTO_COMPANION, Team.ENEMY)).not.toBeNull()
    })

    it('should restore everything when skill activation fails mid-swap', () => {
      executePlaceCharacter(grid, skillManager, 1, PHRAESTO, Team.ALLY)
      const companionHex = findCharacterHex(grid, PHRAESTO_COMPANION, Team.ALLY)!
      performPlace(grid, 4, ENEMY_A, Team.ENEMY)
      performPlace(grid, 5, ENEMY_B, Team.ENEMY)

      // No free enemy tile for the companion: reactivation throws, rollback
      const result = executeSwapCharacters(grid, skillManager, 1, 4)

      expect(result).toBe(false)
      expect(grid.getTileById(1).characterId).toBe(PHRAESTO)
      expect(grid.getTileById(1).team).toBe(Team.ALLY)
      expect(grid.getTileById(4).characterId).toBe(ENEMY_A)
      expect(grid.getTileById(4).team).toBe(Team.ENEMY)
      expect(skillManager.hasActiveSkill(PHRAESTO, Team.ALLY)).toBe(true)
      // Companion restored to its original hex with no duplicates anywhere
      expect(findCharacterHex(grid, PHRAESTO_COMPANION, Team.ALLY)).toBe(companionHex)
      const companionTiles = grid
        .getAllTiles()
        .filter((tile) => tile.characterId === PHRAESTO_COMPANION)
      expect(companionTiles).toHaveLength(1)
      expect(getTilesWithCharacters(grid)).toHaveLength(4)
    })
  })

  describe('executeSwapCharacters - phantimal handling', () => {
    const phantimalId = toPhantimalId(1)

    it('should reject a cross-team swap with a phantimal, from either side', () => {
      performPlace(grid, 1, ALLY_A, Team.ALLY)
      performPlace(grid, 2, phantimalId, Team.ALLY)
      performPlace(grid, 4, phantimalId, Team.ENEMY)
      performPlace(grid, 5, ENEMY_A, Team.ENEMY)

      expect(executeSwapCharacters(grid, skillManager, 1, 4)).toBe(false)
      expect(executeSwapCharacters(grid, skillManager, 2, 5)).toBe(false)
    })

    it('should swap a character and a phantimal on the same team', () => {
      performPlace(grid, 1, ALLY_A, Team.ALLY)
      performPlace(grid, 2, phantimalId, Team.ALLY)

      const result = executeSwapCharacters(grid, skillManager, 1, 2)

      expect(result).toBe(true)
      expect(grid.getTileById(1).characterId).toBe(phantimalId)
      expect(grid.getTileById(2).characterId).toBe(ALLY_A)
      expect(grid.getTileById(1).team).toBe(Team.ALLY)
      expect(grid.getTileById(2).team).toBe(Team.ALLY)
      // Capacity unchanged: the character counts, the phantimal is exempt
      expect(isCharacterOnTeam(grid, ALLY_A, Team.ALLY)).toBe(true)
      expect(getAvailableTeamSize(grid, Team.ALLY)).toBe(4)
    })
  })
})
