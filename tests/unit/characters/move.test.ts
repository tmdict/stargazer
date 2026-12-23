import { beforeEach, describe, expect, it, vi } from 'vitest'

import { findCharacterHex, getMaxTeamSize } from '@/lib/characters/character'
import { executeMoveCharacter } from '@/lib/characters/move'
import { executePlaceCharacter, performPlace } from '@/lib/characters/place'
import { Grid } from '@/lib/grid'
import { SkillManager } from '@/lib/skills/skill'
import { State } from '@/lib/types/state'
import { Team } from '@/lib/types/team'
import { ALLY_A, ALLY_B, ENEMY_A, EVIE, PHRAESTO, PHRAESTO_COMPANION } from '../fixtures/characters'
import { STANDARD_ARENA, STANDARD_GRID } from '../fixtures/grid'
import { NO_LOOKUPS } from '../fixtures/skills'

// Runs against the real SkillManager and skill registry: the fixture ids have
// no registered skill, and Phraesto drives the cross-team lifecycle tests
// because his companion spawn is observable and throws for real when the
// destination team has no free tile.

describe('move.ts', () => {
  let grid: Grid
  let skillManager: SkillManager

  beforeEach(() => {
    grid = new Grid(STANDARD_GRID, STANDARD_ARENA)
    skillManager = new SkillManager(NO_LOOKUPS)
  })

  describe('executeMoveCharacter - basic validation', () => {
    it('should reject move when the source does not hold the character', () => {
      performPlace(grid, 1, ALLY_A, Team.ALLY)

      const result = executeMoveCharacter(grid, skillManager, 1, 2, ALLY_B)

      expect(result).toBe(false)
      expect(grid.getTileById(1).characterId).toBe(ALLY_A)
      expect(grid.getTileById(2).characterId).toBeUndefined()

      // An empty source resolves to the same identity-mismatch guard
      expect(executeMoveCharacter(grid, skillManager, 3, 2, ALLY_A)).toBe(false)
    })
  })

  describe('executeMoveCharacter - same team movement', () => {
    it('should move a character within its own team and refresh active skills', () => {
      // Evie's quill points at her rearmost ally, so its target shows the refresh.
      const quillTarget = () => [...skillManager.getAllSkillTargets().values()][0]?.targetHexId
      executePlaceCharacter(grid, skillManager, 3, EVIE, Team.ALLY)
      performPlace(grid, 1, ALLY_A, Team.ALLY)
      expect(quillTarget()).toBeUndefined()
      expect(executeMoveCharacter(grid, skillManager, 1, 2, ALLY_A)).toBe(true)
      expect(grid.getTileById(1).characterId).toBeUndefined()
      expect(grid.getTileById(2).characterId).toBe(ALLY_A)
      expect(grid.getTileById(2).team).toBe(Team.ALLY)
      expect(grid.getTileById(1).state).toBe(State.AVAILABLE_ALLY)
      expect(grid.getTileById(2).state).toBe(State.OCCUPIED_ALLY)
      expect(quillTarget()).toBe(2)

      performPlace(grid, 4, ENEMY_A, Team.ENEMY)
      expect(executeMoveCharacter(grid, skillManager, 4, 5, ENEMY_A)).toBe(true)
      expect(grid.getTileById(4).characterId).toBeUndefined()
      expect(grid.getTileById(5).characterId).toBe(ENEMY_A)
      expect(grid.getTileById(5).team).toBe(Team.ENEMY)
    })
  })

  describe('executeMoveCharacter - cross-team movement with skills', () => {
    it('should deactivate the skill on the old team and reactivate on the new', () => {
      executePlaceCharacter(grid, skillManager, 1, PHRAESTO, Team.ALLY)

      const result = executeMoveCharacter(grid, skillManager, 1, 4, PHRAESTO)

      expect(result).toBe(true)
      expect(skillManager.hasActiveSkill(PHRAESTO, Team.ALLY)).toBe(false)
      expect(skillManager.hasActiveSkill(PHRAESTO, Team.ENEMY)).toBe(true)
      // The companion follows: gone from the ally side, respawned enemy-side
      // (hex 5 is the only free enemy tile)
      expect(findCharacterHex(grid, PHRAESTO_COMPANION, Team.ALLY)).toBeNull()
      expect(findCharacterHex(grid, PHRAESTO_COMPANION, Team.ENEMY)).toBe(5)
      expect(getMaxTeamSize(grid, Team.ALLY)).toBe(5)
      expect(getMaxTeamSize(grid, Team.ENEMY)).toBe(6)
    })
  })

  describe('executeMoveCharacter - companion handling', () => {
    it('should undo the whole move when the skill cannot start on the other team', () => {
      // Deterministic spawns: the first pick (initial spawn) takes the first
      // free ally tile, later picks (the rollback re-spawn) take the last, so
      // the re-spawn lands on the other tile and restoreCompanions must move
      // the companion back to its stored hex.
      const random = vi.spyOn(Math, 'random')
      random.mockReturnValueOnce(0).mockReturnValue(0.99)

      executePlaceCharacter(grid, skillManager, 1, PHRAESTO, Team.ALLY)
      const storedHex = findCharacterHex(grid, PHRAESTO_COMPANION, Team.ALLY)!
      const otherHex = storedHex === 2 ? 3 : 2
      performPlace(grid, 5, ENEMY_A, Team.ENEMY) // block the enemy-side spawn

      const result = executeMoveCharacter(grid, skillManager, 1, 4, PHRAESTO)

      expect(result).toBe(false)
      expect(grid.getTileById(1).characterId).toBe(PHRAESTO)
      expect(skillManager.hasActiveSkill(PHRAESTO, Team.ALLY)).toBe(true)
      // The destination must be fully vacated, no duplicate left behind
      expect(grid.getTileById(4).characterId).toBeUndefined()
      expect(grid.getTileById(4).state).toBe(State.AVAILABLE_ENEMY)
      expect(findCharacterHex(grid, PHRAESTO_COMPANION, Team.ALLY)).toBe(storedHex)
      expect(grid.getTileById(otherHex).characterId).toBeUndefined()
      // The restored companion keeps its picture
      expect(
        skillManager
          .getImageModifiersByCharacterAndTeam()
          .get(`${PHRAESTO_COMPANION}-${Team.ALLY}`),
      ).toBe('phraesto-shadow')
      random.mockRestore()
    })
  })
})
