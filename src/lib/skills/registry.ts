import { decomposeUnitId } from '../characters/unitBand'
import type { PickCheck } from './utils/check'

// Generic skill interface - Context is parameterized to avoid circular dep with SkillContext in skill.ts
export interface SkillBase<Context = unknown> {
  id: string
  characterId: number
  // The picture a board draws the owner with in place of its portrait (Elijah
  // alone, beside Lailah).
  imageModifier?: string
  // How many companions the skill spawns, each N * COMPANION_ID_OFFSET + its
  // owner (N from 1); absent when it spawns none.
  companionCount?: number
  // The picture a board draws the companions with.
  companionImageModifier?: string
  targetingColorModifier?: string
  companionRange?: number
  // A skill that only spawns companions, which the Skills dropdown leaves out.
  drawsNothing?: boolean
  // Whom its pick passes over. Without one it takes anyone.
  check?: PickCheck
  // How many units it picks, where it can pick several that share a tile once a
  // battle starts.
  picks?: number
  // Whom the skill picks on a board, without drawing anything.
  aim?: (context: Context) => { targetHexId: number | null } | null
  onActivate: (context: Context) => void
  onDeactivate: (context: Context) => void
  onUpdate?: (context: Context) => void
}

// Registry stores SkillBase<unknown>, typed wrappers in skill.ts provide type safety
const skillRegistry = new Map<number, SkillBase<unknown>>()

export function registerSkill<Context>(skill: SkillBase<Context>): void {
  skillRegistry.set(skill.characterId, skill as SkillBase<unknown>)
}

export function getCharacterSkill<Context = unknown>(
  characterId: number,
): SkillBase<Context> | undefined {
  // A synergy or Trial copy runs its base hero's skill; instance state stays
  // keyed by the placed id at the call sites, only the definition lookup strips.
  return skillRegistry.get(decomposeUnitId(characterId).localId) as SkillBase<Context> | undefined
}

export function hasSkill(characterId: number): boolean {
  return skillRegistry.has(decomposeUnitId(characterId).localId)
}

// Every registered skill, for registry-wide contract tests and lookups across skills.
export function getRegisteredSkills(): ReadonlyArray<SkillBase<unknown>> {
  return [...skillRegistry.values()]
}

export function hasCompanionSkill(characterId: number): boolean {
  return getCharacterSkill(characterId)?.companionCount !== undefined
}
