/* The opening table in the data pack. The boards' arrows read it as the Opening
 * list does, so it loads with the app. The pack is pinned apart from this repo
 * and may lack the file. */

import { heroOf } from '@/lib/characters/unitData'
import { readAttackRules, type AttackRule } from './attackRules'
import { readOpeningTable } from './table'

const files = import.meta.glob<{ heroes: unknown; attacks?: unknown }>(
  '@/pack/opening/heroes.json',
  {
    eager: true,
    import: 'default',
  },
)
const file = Object.values(files)[0]

export const OPENING_IN_PACK = file !== undefined
export const OPENING_TABLE = readOpeningTable(file?.heroes ?? {}).table

const attackRules = readAttackRules(file?.attacks).rules
export const attackRuleOf = (id: number): AttackRule | undefined =>
  attackRules.get(heroOf(id) ?? '')

/* Whether the Arena's row of lists shows Opening to everyone. */
export const OPENING_PUBLIC = false
