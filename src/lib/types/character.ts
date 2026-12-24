import type { Rule } from './rule'
import type { CharacterTags } from './skill'
import { Team } from './team'

export interface CharacterType {
  id: number
  name: string
  level: string
  faction: string
  class: string
  damage: string
  energy: readonly number[]
  range: number
  // Set only on a hero whose range says otherwise: 1 is melee, more is ranged.
  melee?: boolean
  season: number
  tags: CharacterTags
  rules?: readonly Rule[]
  // Faction placeholder stand-in (see lib/characters/placeholder.ts): faction
  // is real, class and damage are 'none'. Absent on real heroes.
  placeholder?: true
  // An Honor Duel creature (src/data/hd/creature/): a Trial unit that is no
  // hero. Its faction is real, and it has no class, damage type or energy.
  creature?: true
  team?: Team // Team assignment for placement
}

// Heroes a picker shows greyed and never picks, and the line hovering or
// tapping one shows under its name.
export interface LockedHeroes {
  ids: ReadonlySet<number>
  note: string
}
