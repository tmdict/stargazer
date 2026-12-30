import type { Grid, GridTile } from '@/lib/grid'
import { closestTarget } from '@/lib/pathfinding'
import type { Team } from '@/lib/types/team'

interface Fighter {
  team: Team
  tile: number
  number: number
}

/* The enemy a unit's normal attack goes for, among `units`. One the others close in
 * has none yet. */
export function attacked<T extends Fighter>(
  grid: Grid,
  unit: Fighter & { range: number },
  units: readonly T[],
): T | undefined {
  const foes = units.filter((other) => other.team !== unit.team)
  // Several can stand on one tile, so each foe comes with a tile of its own.
  const tiles: GridTile[] = foes.map(({ tile, team, number }) => ({
    ...grid.getTileById(tile),
    team,
    order: number,
  }))
  const target = closestTarget(
    grid.getTileById(unit.tile),
    tiles,
    unit.range,
    (hex) => grid.getTileOrUndefined(hex),
    true,
  )
  return target && foes[tiles.indexOf(target)]
}
