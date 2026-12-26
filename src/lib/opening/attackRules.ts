/* Heroes whose normal attack goes for another enemy than the usual one, for the
 * boards' arrows and the Opening list alike. */

import { fits, isRecord, isTrue, oneOf } from './checks'

export interface AttackRule {
  // Of the enemies in range, goes for the nearest or the farthest one.
  pick: 'nearest' | 'farthest'
  // Has the whole board in range.
  anywhere?: true
  // Cannot shoot past a wall next to it.
  wallsBlock?: true
}

const isRule = (value: unknown): value is AttackRule =>
  fits(value, { pick: oneOf(['nearest', 'farthest']) }, { anywhere: isTrue, wallsBlock: isTrue })

/* The rules by hero name, and the names of those this version cannot follow. */
export function readAttackRules(attacks: unknown): {
  rules: ReadonlyMap<string, AttackRule>
  unread: string[]
} {
  const rules = new Map<string, AttackRule>()
  const unread: string[] = []
  for (const [hero, rule] of Object.entries(isRecord(attacks) ? attacks : {})) {
    if (isRule(rule)) rules.set(hero, rule)
    else unread.push(hero)
  }
  return { rules, unread }
}
