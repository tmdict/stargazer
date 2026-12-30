/* A skill that checks whether a unit can be picked passes over the ones
 * that cannot and takes the next in its own order. The skill says so once, as
 * its `check`; the boards and the Opening list both run the pick through here,
 * each with what protects the units on its board. */

import type { Grid } from '../../grid'
import type { Team } from '../../types/team'
import type { SkillManager, SkillTargetInfo } from '../skill'

export const PROTECTIONS = [
  'invincible',
  'untargetable',
  'immune',
  'unaffected',
  'steadfast',
  'undying',
  'low-priority',
] as const
export type Protection = (typeof PROTECTIONS)[number]

export const CANNOT_BE_PICKED: readonly Protection[] = ['invincible', 'untargetable']
// Picked only when nobody else is left.
export const PICKED_LAST: readonly Protection[] = ['low-priority']

export interface PickCheck {
  side: 'ally' | 'enemy'
  passesOver: readonly Protection[]
  // Those a unit is picked in spite of when nobody else is left.
  leavesForLast?: readonly Protection[]
  // Picks as if nobody were protected when everyone is.
  elseAnyone?: boolean
}

export const targetable = (side: PickCheck['side']): PickCheck => ({
  side,
  passesOver: CANNOT_BE_PICKED,
  leavesForLast: PICKED_LAST,
})

/* `ask` picks among the units it is given, and `named` says whom an answer
 * names on the checked side. Returns the answer and whom it passed over. */
export function pickChecked<U, A>(
  { passesOver, leavesForLast = [], elseAnyone }: PickCheck,
  units: readonly U[],
  has: (unit: U, types: readonly Protection[]) => boolean,
  ask: (from: readonly U[]) => A,
  named: (answer: A) => readonly U[],
): { answer: A; passedOver: U[] } {
  const without = (types: readonly Protection[]) => units.filter((unit) => !has(unit, types))
  const usual = ask(units)
  const first = without([...passesOver, ...leavesForLast])
  if (first.length === units.length) return { answer: usual, passedOver: [] }
  let answer = ask(first)
  if (!named(answer).length && leavesForLast.length) answer = ask(without(passesOver))
  if (!named(answer).length && elseAnyone) answer = usual
  const picks = named(answer)
  // A pick that needs two units may drop one that nothing protects.
  const passedOver = named(usual).filter((unit) => !picks.includes(unit) && !first.includes(unit))
  return { answer, passedOver }
}

// The tiles a target names: a pair, its one tile or those of its arrows.
export const namedTiles = (target: SkillTargetInfo | null | undefined): readonly number[] => {
  const { allyHexId, enemyHexId, arrows } = target?.metadata ?? {}
  if (typeof allyHexId === 'number' && typeof enemyHexId === 'number') {
    return [allyHexId, enemyHexId]
  }
  if (target?.targetHexId != null) return [target.targetHexId]
  return arrows?.map((arrow) => arrow.toHexId) ?? []
}

/* Runs a pick on a board past the units its check rules out. `ask` gets the
 * board without them, and `named` says whose tiles an answer names. */
export function pickOnBoard<A>(
  check: PickCheck,
  { grid, team }: { grid: Grid; team: Team },
  protections: ReturnType<SkillManager['protectionsOn']>,
  ask: (grid: Grid) => A,
  named: (answer: A) => readonly number[],
): { answer: A; passedOver: number[] } {
  if (!protections.size) return { answer: ask(grid), passedOver: [] }
  const own = check.side === 'ally'
  const side = [...grid.getAllTiles()]
    .filter((tile) => tile.characterId !== undefined && (tile.team === team) === own)
    .map((tile) => tile.hex.getId())
  return pickChecked(
    check,
    side,
    (hexId, types) => !!protections.get(hexId)?.some(({ type }) => types.includes(type)),
    (from) =>
      ask(
        from.length === side.length
          ? grid
          : grid.without(new Set(side.filter((id) => !from.includes(id)))),
      ),
    (answer) => named(answer).filter((hexId) => side.includes(hexId)),
  )
}
