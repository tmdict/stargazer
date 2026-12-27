import type { Rule } from './rule'
import type { ItemTags } from './skill'

// Seasonal Phantimals. Structural data (src/data/seasonal/phantimal/<name>.json);
// names in src/locales/seasonal/phantimal/<name>.json, skill text in each skill
// language's _phantimals.json (SkillPhantimals).
export interface PhantimalType {
  id: number
  name: string
  season: number
  range: number // attack range, used when the phantimal targets on the grid
  damage: string // 'physical' | 'magic' → game.<damage> label + damage-<damage> icon
  faction: string // faction slug → game.<faction> label + faction-<faction> icon
  class: string // class slug → game.<class> label + class-<class> icon
  qualifyingFactions?: readonly string[] // factions counted toward the team requirement; default [faction]
  targeting?: boolean // draws the seasonal skill targeting (Spirit Mark); absent = off
  tags?: ItemTags // absent = none
  rules?: readonly Rule[]
}
