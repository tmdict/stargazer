import { placeInOrder, type GridTile } from './grid'
import type { Hex } from './hex'
import { attackRuleOf } from './opening/pack'
import { isWall, State } from './types/state'
import { Team } from './types/team'

type GetTile = (hex: Hex) => GridTile | undefined

const isFree = (tile: GridTile): boolean => tile.characterId === undefined
const isSolid = (tile: GridTile): boolean => tile.state === State.BLOCKED

// What a unit can walk over, each tried only when the one before reaches no
// target.
const OPEN_WAYS: ((tile: GridTile) => boolean)[] = [
  (tile) => !isWall(tile.state) && isFree(tile),
  (tile) => !isSolid(tile) && isFree(tile),
]
// For a unit the others close in, which has no target until they walk off: it gets
// the one it would have without them.
const CLOSED_WAYS: typeof OPEN_WAYS = [(tile) => !isWall(tile.state), (tile) => !isSolid(tile)]

// The tiles with some target in range that take the fewest moves to reach: the
// unit's own tile alone when one is in range already.
function nearestStops(
  start: Hex,
  inRange: (hex: Hex) => boolean,
  getTile: GetTile,
  canTraverse: (tile: GridTile) => boolean,
): Hex[] {
  const visited = new Set([start.toString()])
  let reached = [start]
  while (reached.length) {
    const stops = reached.filter(inRange)
    if (stops.length) return stops

    const next: Hex[] = []
    for (const hex of reached.flatMap((from) => from.getNeighbors())) {
      const tile = getTile(hex)
      if (!tile || !canTraverse(tile) || visited.has(hex.toString())) continue
      visited.add(hex.toString())
      next.push(tile.hex)
    }
    reached = next
  }
  return []
}

// Squared straight-line distance, which tells apart tiles the same number of
// moves away.
const straightDistance = (a: Hex, b: Hex): number =>
  (a.q - b.q) ** 2 + (a.r - b.r) ** 2 + (a.s - b.s) ** 2

/**
 * The target a unit goes for as the battle starts: the one it needs the fewest
 * moves to get in range of. Among targets already in range the nearest in a
 * straight line wins, and any other tie goes to the one furthest back in its
 * team. With `openOnly`, a unit the others close in has none.
 */
export function closestTarget(
  source: GridTile,
  targets: readonly GridTile[],
  range: number,
  getTile: GetTile,
  openOnly = false,
): GridTile | undefined {
  if (!targets.length) return undefined

  const own = attackRuleOf(source.characterId ?? 0)
  const reach = own?.anywhere ? Infinity : range
  const isOpen = (from: Hex, to: Hex) =>
    !from.getNeighbors().some((hex) => {
      const tile = getTile(hex)
      return tile && isWall(tile.state) && hex.distance(to) < from.distance(to)
    })
  const reaches = (from: Hex, target: GridTile) =>
    from.distance(target.hex) <= reach && (!own?.wallsBlock || isOpen(from, target.hex))
  const inRange = (hex: Hex) => targets.some((target) => reaches(hex, target))
  const lastFirst = (a: GridTile, b: GridTile) => placeInOrder(b) - placeInOrder(a)
  // Opposite ways round for the two teams, so that a turned board gives the
  // turned arrows.
  const byTile = (a: Hex, b: Hex) => (source.team === Team.ENEMY ? -1 : 1) * (b.getId() - a.getId())

  for (const canTraverse of openOnly ? OPEN_WAYS : [...OPEN_WAYS, ...CLOSED_WAYS]) {
    const stops = nearestStops(source.hex, inRange, getTile, canTraverse)
    if (!stops.length) continue

    const walks = !stops[0]!.equals(source.hex)
    const [target] = targets
      .filter((candidate) => stops.some((stop) => reaches(stop, candidate)))
      .sort(
        (a, b) =>
          (walks ? 0 : straightDistance(source.hex, a.hex) - straightDistance(source.hex, b.hex)) ||
          lastFirst(a, b),
      )
    if (!own) return target

    const stop = stops
      .filter((hex) => reaches(hex, target!))
      .sort(
        (a, b) =>
          straightDistance(a, target!.hex) - straightDistance(b, target!.hex) || byTile(a, b),
      )[0]!
    const sign = own.pick === 'nearest' ? 1 : -1
    const [picked] = targets
      .filter((candidate) => reaches(stop, candidate))
      .sort((a, b) => sign * (stop.distance(a.hex) - stop.distance(b.hex)) || lastFirst(b, a))
    return picked
  }
  return undefined
}

/** The tile of a unit's closest target. */
export function findClosestTarget(...search: Parameters<typeof closestTarget>): number | null {
  return closestTarget(...search)?.hex.getId() ?? null
}

/**
 * The closest target of every unit of a team, as hex id to hex id.
 */
export function getClosestTargetMap(
  tilesWithCharacters: GridTile[],
  sourceTeam: Team,
  targetTeam: Team,
  getTile: GetTile,
  characterRanges: Map<number, number> = new Map(),
): Map<number, number> {
  const result = new Map<number, number>()
  const targets = tilesWithCharacters.filter((tile) => tile.team === targetTeam)

  for (const source of tilesWithCharacters) {
    if (source.team !== sourceTeam) continue
    const range = source.characterId ? (characterRanges.get(source.characterId) ?? 1) : 1
    const target = findClosestTarget(source, targets, range, getTile)
    if (target !== null) result.set(source.hex.getId(), target)
  }

  return result
}
