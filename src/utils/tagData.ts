/* The tags and modifiers the hero data uses, read once: the vocabulary behind
 * every tag menu, chip and link. */

import { compareCharacters } from '@/lib/filterOrder'
import { ENERGY_KEY, mechanicKeys, totalEnergy } from '@/lib/mechanics'
import { MECHANIC_TAGS, type TagGroup } from '@/lib/mechanicTags'
import { tagVocabulary, type ModifierKind, type TagVocabulary } from '@/lib/tags'
import type { CharacterType } from '@/lib/types/character'
import { loadCharacters } from '../lib/dataLoader'

let vocabulary: TagVocabulary | null = null

export function loadTagVocabulary(): TagVocabulary {
  vocabulary ??= tagVocabulary(loadCharacters(), modifierKind)
  return vocabulary
}

export function modifierKind(mod: string): ModifierKind {
  if (MECHANIC_TAGS.has(mod)) return 'tag'
  return loadCharacters().some((c) => !c.placeholder && c.name === mod) ? 'hero' : 'word'
}

interface MechanicGroup {
  // A tag, or the energy filter's key.
  key: string
  characters: CharacterType[]
}

/** The heroes under each mechanic: a tag's carriers, and under the energy
 * filter every hero with starting energy. Mechanics in menu order, heroes in
 * the order every hero list uses. */
export function loadMechanicGroups(): MechanicGroup[] {
  const characters = [...loadCharacters()].sort(compareCharacters)
  return mechanicKeys(loadTagVocabulary()).map((key) => ({
    key,
    characters: characters.filter((c) =>
      key === ENERGY_KEY ? totalEnergy(c) > 0 : Object.hasOwn(c.tags, key),
    ),
  }))
}

const SIDES: readonly { key: string; groups: readonly TagGroup[] }[] = [
  { key: 'mechanics-side-team', groups: ['buffs', 'protection'] },
  { key: 'mechanics-side-enemies', groups: ['control', 'debuffs', 'denial'] },
  { key: 'mechanics-side-style', groups: ['damage', 'energy', 'targeting', 'other'] },
]

export interface MechanicSide {
  // The app label key of its heading.
  key: string
  groups: { group: TagGroup; keys: string[] }[]
}

/** Every mechanic as the Mechanics guide lists them: three sides, their groups,
 * and in each group the mechanics most heroes have first. */
export function loadMechanicSides(): MechanicSide[] {
  const counts = new Map(
    loadMechanicGroups().map(({ key, characters }) => [key, characters.length]),
  )
  const keysOf = (group: TagGroup): string[] => {
    const tags = [...counts.keys()]
      .filter((key) => MECHANIC_TAGS.get(key)?.group === group)
      .sort((a, b) => counts.get(b)! - counts.get(a)!)
    return group === 'energy' ? [...tags, ENERGY_KEY] : tags
  }
  return SIDES.map(({ key, groups }) => ({
    key,
    groups: groups
      .map((group) => ({ group, keys: keysOf(group) }))
      .filter(({ keys }) => keys.length > 0),
  }))
}
