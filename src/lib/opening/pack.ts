/* The opening table in the data pack. The boards' arrows read it as the Opening
 * list does, so it loads with the app, scrambled. The pack is pinned apart from
 * this repo and may lack the table. */

import { heroOf } from '@/lib/characters/unitData'
import packed from '@/pack/opening/table'
import { readAttackRules, type AttackRule } from './attackRules'
import { readOpeningTable } from './table'

/* The key is what each character of the plain text, in order, became. */
function unscrambled({ key, text }: { key: string; text: string }): string {
  const plain = [...key].sort()
  const back = new Map([...key].map((character, i) => [character, plain[i]!]))
  return Array.from(text, (character) => back.get(character)!).join('')
}

const file: { heroes?: unknown; attacks?: unknown } | null =
  packed && JSON.parse(unscrambled(packed))

export const OPENING_IN_PACK = file !== null
export const OPENING_TABLE = readOpeningTable(file?.heroes ?? {}).table

const attackRules = readAttackRules(file?.attacks).rules
export const attackRuleOf = (id: number): AttackRule | undefined =>
  attackRules.get(heroOf(id) ?? '')

/* Whether the Arena's row of lists shows Opening to everyone. */
export const OPENING_PUBLIC = false
