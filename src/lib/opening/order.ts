import { getOpposingTeam } from '@/lib/characters/character'
import { Team } from '@/lib/types/team'

// A team's units from its front to its back.
export const frontToBack = <T extends { team: Team; tile: number }>(
  units: readonly T[],
  team: Team,
): T[] =>
  units
    .filter((unit) => unit.team === team)
    .sort((a, b) => (team === Team.ALLY ? b.tile - a.tile : a.tile - b.tile))

/* The order units act in when a battle starts: the attacking team, then the
 * defending one, each from its front tiles to its back tiles. The ally side's
 * front has the high tile numbers, the enemy side's the low ones. */
export function openingOrder<T extends { team: Team; tile: number }>(
  units: readonly T[],
  attacker: Team,
): T[] {
  return [attacker, getOpposingTeam(attacker)].flatMap((team) => frontToBack(units, team))
}
