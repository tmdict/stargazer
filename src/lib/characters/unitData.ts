/* A unit's data file, its range, and the traits skills read, by unit id. */

import { loadCharacters, loadCreatures, loadPhantimals } from '../dataLoader'
import { getCharacterSkill, type SkillLookups } from '../skills/skill'
import type { CharacterType } from '../types/character'
import type { PhantimalType } from '../types/phantimal'
import { isCompanionId, toBaseHeroId } from './character'
import { getMainCharacterId } from './companion'
import { isMelee } from './melee'
import { inPhantimalBand, toLocalPhantimalId } from './phantimal'
import { isPlaceholderId } from './placeholder'

let files:
  { heroes: Map<number, CharacterType>; phantimals: Map<number, PhantimalType> } | undefined
const data = () =>
  (files ??= {
    heroes: new Map([...loadCharacters(), ...loadCreatures()].map((unit) => [unit.id, unit])),
    phantimals: new Map(loadPhantimals().map((phantimal) => [phantimal.id, phantimal])),
  })

const phantimalData = (unitId: number) => data().phantimals.get(toLocalPhantimalId(unitId))

// A companion, a synergy copy or a Trial copy answers with its base hero's
// file, a Trial copy of a creature with the creature's, and a phantimal's
// companion with its phantimal's.
export const unitData = (unitId: number): CharacterType | PhantimalType | undefined =>
  inPhantimalBand(unitId) ? phantimalData(unitId) : data().heroes.get(toBaseHeroId(unitId))

// A hero in its own right, by the name its data file has: the units a skill
// brings along, phantimals and placeholders have no skills of their own.
export const heroOf = (id: number): string | null =>
  inPhantimalBand(id) || isCompanionId(id) || isPlaceholderId(id)
    ? null
    : (unitData(id)?.name ?? null)

// A companion's own range, where its owner's skill sets one (Lailah is melee
// beside a ranged Elijah).
const companionRange = (unitId: number): number | undefined =>
  isCompanionId(unitId) ? getCharacterSkill(getMainCharacterId(unitId))?.companionRange : undefined

export const unitRange = (unitId: number): number =>
  companionRange(unitId) ?? unitData(unitId)?.range ?? 1

export const UNIT_LOOKUPS: SkillLookups = {
  factionOf: (id) => unitData(id)?.faction,
  classOf: (id) => unitData(id)?.class,
  isMelee: (id) => {
    const range = companionRange(id)
    const unit = range === undefined ? unitData(id) : { range }
    return !!unit && isMelee(unit)
  },
  opensWith: () => [],
  seasonalTargeting: (id) => inPhantimalBand(id) && phantimalData(id)?.targeting === true,
}
