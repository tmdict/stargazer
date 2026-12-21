/* The rules by which a generated set leaves a hero out at its levels, on the
 * PvP team generator and through Generate on the Arena and Teams: the
 * always-on ones, and on the generator page a lowest paragon the visitor
 * picks. A hero left out stays in the roster as it is. Who Would Win? brings a
 * hero the always-on rules leave out in at Supreme+ with six stars instead. */

import type { UpgradeLevels } from '@/lib/characters/upgradeLevels'

export type LeaveOutRule = (levels: UpgradeLevels) => boolean

// Below Supreme+, or with fewer than three EX stars. The generator's left-out
// sentence and its lowest paragon tip say these two rules in words
// (sl-left-out, sl-left-out-one, sl-lowest-paragon-tip), so a rule added here
// changes that text too.
export const PVP_RULES: readonly LeaveOutRule[] = [
  ({ paragon }) => paragon < 0,
  ({ refinement }) => refinement < -3,
]

export const belowParagon =
  (level: number): LeaveOutRule =>
  ({ paragon }) =>
    paragon < level

export const isLeftOut = (levels: UpgradeLevels, rules: readonly LeaveOutRule[]): boolean =>
  rules.some((rule) => rule(levels))
