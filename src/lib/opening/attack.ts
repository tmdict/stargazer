import type { Grid } from '@/lib/grid'
import { findClosestTarget } from '@/lib/pathfinding'
import type { Team } from '@/lib/types/team'

interface Fighter {
  team: Team
  tile: number
  range: number
}

/* The enemy a unit's normal attack goes for, among `units`. */
export function attacked<T extends { team: Team; tile: number }>(
  grid: Grid,
  unit: Fighter,
  units: readonly T[],
): T | undefined {
  const tileOf = (other: { tile: number }) => grid.getTileById(other.tile)
  const foes = units.filter((other) => other.team !== unit.team)
  const at = findClosestTarget(tileOf(unit), foes.map(tileOf), unit.range, (hex) =>
    grid.getTileOrUndefined(hex),
  )
  return foes.find((other) => other.tile === at)
}
