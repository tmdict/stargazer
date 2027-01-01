/* Where a unit ends up when a skill moves it or brings it onto the board. Each
 * rule is one a player sees in battle, so it reads tiles and units only. */

import type { Grid } from '@/lib/grid'
import { Hex, nearestHex } from '@/lib/hex'
import type { MapConfig } from '@/lib/maps'
import { rocksOf } from '@/lib/skills/characters/kulu'
import { mirrorHex } from '@/lib/skills/utils/symmetry'
import { isWall, State } from '@/lib/types/state'
import { Team } from '@/lib/types/team'
import type { ArrivalWord, LandingWord } from './table'

interface Standing {
  team: Team
  tile: number
  // Its place in the order units act in.
  number: number
  range: number
  // The number of the enemy it is fighting.
  fights?: number
  // An area doesn't count it.
  uncounted?: boolean
}

interface Landing {
  grid: Grid
  unit: Standing
  target?: Standing
  // Nothing can control the target.
  firm?: boolean
  taken: ReadonlySet<number>
  // Everyone else who can be picked, where they stood before this effect moved
  // anyone.
  others: readonly Standing[]
  // The effect's own measures: how near whoever it looks for is, how far it moves
  // somebody, and how far off its line it looks, in degrees.
  within?: number
  tiles?: number
  angle?: number
  // The places round the hero, and the directions round its target, in the order
  // they are tried.
  places?: readonly (number | null)[]
  round?: readonly number[]
}

/* The tile a unit lands on, or undefined where it stays. */
type LandingRule = (landing: Landing) => number | undefined

const DIRECTIONS = [0, 1, 2, 3, 4, 5]
// Allies face the top right of the board, enemies the bottom left.
export const facing = (team: Team): number => (team === Team.ALLY ? 0 : 3)

const enemiesOf = (unit: Standing, others: readonly Standing[]): Standing[] =>
  others.filter((other) => other.team !== unit.team)

// How far ahead of the other a tile lies, the way `team` faces.
export const depth = (hex: Hex, team: Team): number =>
  hex.getDiagonal() * (team === Team.ALLY ? 1 : -1)
const straight = (a: Hex, b: Hex): number => (a.q - b.q) ** 2 + (a.r - b.r) ** 2 + (a.s - b.s) ** 2

// The tile at `hex`, wall or not, unless it is off the board.
const tileAt = (grid: Grid, hex: Hex): number | undefined =>
  grid.getTileOrUndefined(hex)?.hex.getId()

// The tile at `hex`, unless it is off the board or a wall.
const groundAt = (grid: Grid, hex: Hex): number | undefined => {
  const tile = grid.getTileOrUndefined(hex)
  return tile && !isWall(tile.state) ? tile.hex.getId() : undefined
}

const firstFree = (
  tiles: readonly (number | undefined)[],
  taken: ReadonlySet<number>,
): number | undefined => tiles.find((tile) => tile !== undefined && !taken.has(tile))

const firstGround = (tiles: readonly (number | undefined)[]): number | undefined =>
  tiles.find((tile) => tile !== undefined)

// Beside the target, on the free tile the fewest tiles away. Equally near ones
// go in the order of `round`. With every tile taken, the nearest one all the same.
export const besideTarget: LandingRule = ({ grid, unit, target, taken, round = [] }) => {
  if (!target) return undefined
  const from = grid.getHexById(unit.tile)
  const around = round
    .map((direction) => grid.getHexById(target.tile).neighbor(direction))
    .sort((a, b) => a.distance(from) - b.distance(from))
    .map((hex) => groundAt(grid, hex))
  const others = new Set([...taken].filter((tile) => tile !== unit.tile))
  return firstFree(around, others) ?? firstGround(around)
}

// Up to `tiles` straight ahead, as far as there is a tile to land on. A unit
// already there does not stop it.
const straightAhead: LandingRule = ({ grid, unit, tiles = 0 }) => {
  const ahead = [grid.getHexById(unit.tile)]
  for (let step = 0; step < tiles; step++) ahead.push(ahead.at(-1)!.neighbor(facing(unit.team)))
  return firstGround(ahead.reverse().map((hex) => groundAt(grid, hex)))
}

// The target lands beside the puller, on the tile that faces it. Where that is
// taken: the tiles either side of it, the one nearer the target first, then the
// next pair, then the tile behind the puller, then along the line between them.
const pulledBeside: LandingRule = ({ grid, unit, target, taken }) => {
  if (!target) return undefined
  const puller = grid.getHexById(unit.tile)
  const from = grid.getHexById(target.tile)
  const line = { q: from.q - puller.q, r: from.r - puller.r, s: from.s - puller.s }
  const tiles = Math.sqrt((line.q ** 2 + line.r ** 2 + line.s ** 2) / 2)
  if (tiles === 0) return undefined
  const along = (distance: number): Hex =>
    puller.add(
      nearestHex(
        (line.q * distance) / tiles,
        (line.r * distance) / tiles,
        (line.s * distance) / tiles,
      ),
    )
  const nearness = (direction: number): number => {
    const { q, r, s } = new Hex(0, 0, 0).neighbor(direction)
    return q * line.q + r * line.r + s * line.s
  }

  const facingTile = along(1)
  const towards = DIRECTIONS.find((d) => puller.neighbor(d).equals(facingTile))!
  const pair = (by: number): number[] =>
    [towards - by, towards + by].sort((a, b) => nearness(b) - nearness(a))
  const beside = [towards, ...pair(1), ...pair(2), towards + 3].map((d) => puller.neighbor(d))
  const between: Hex[] = []
  for (let half = 3; half <= Math.floor(tiles * 2) - 2; half++) between.push(along(half / 2))

  return firstFree(
    [...beside, ...between].map((hex) => groundAt(grid, hex)),
    taken,
  )
}

// The tile across the middle of the board, whatever is on it.
const mirrored: LandingRule = ({ grid, unit }) =>
  tileAt(grid, mirrorHex(grid.getHexById(unit.tile)))

// Onto the target, or short of it when the target can't be controlled.
const ontoOrShort: LandingRule = ({ grid, unit, target, firm }) => {
  if (!target || !firm) return target?.tile
  const hex = grid.getHexById(target.tile)
  return tileAt(grid, hex.neighbor(directionTo(hex, grid.getHexById(unit.tile))))
}

// The free tile round the target that is the most tiles away from where the unit
// stood, in the first ring that has one. Ties go by the straight line, then in the
// order of `round`, which names only the first ring. Further out they go lane by
// lane from the left, the tile nearer the ally side first, the same for both teams.
const pastTarget: LandingRule = ({ grid, unit, target, taken, round = [] }) => {
  if (!target) return undefined
  const from = grid.getHexById(unit.tile)
  const centre = grid.getHexById(target.tile)
  for (let ring = 1; ring <= 8; ring++) {
    const free = tilesAround(grid, centre, ring, round).filter(
      (hex) => groundAt(grid, hex) !== undefined && !taken.has(hex.getId()),
    )
    const [furthest] = free.sort(
      (a, b) =>
        b.distance(from) - a.distance(from) ||
        straight(b, from) - straight(a, from) ||
        (ring === 1 ? 0 : b.s - a.s || b.r - a.r),
    )
    if (furthest) return furthest.getId()
  }
  return undefined
}

// The board's tiles exactly `ring` tiles from `centre`. The first ring goes in
// the order of `directions`.
function tilesAround(grid: Grid, centre: Hex, ring: number, directions: readonly number[]): Hex[] {
  if (ring === 1) {
    return directions.flatMap(
      (direction) => grid.getTileOrUndefined(centre.neighbor(direction))?.hex ?? [],
    )
  }
  return grid
    .getAllTiles()
    .map((tile) => tile.hex)
    .filter((hex) => hex.distance(centre) === ring)
}

// The tiles of the unit's own lane from the far end back.
const laneFromFarEnd = ({ grid, unit }: Landing): Hex[] => {
  const { s } = grid.getHexById(unit.tile)
  return grid
    .getAllTiles()
    .map((tile) => tile.hex)
    .filter((hex) => hex.s === s)
    .sort((a, b) => depth(b, unit.team) - depth(a, unit.team))
}

const farEndOfLane: LandingRule = (landing) => laneFromFarEnd(landing)[0]?.getId()
const farGroundOfLane: LandingRule = (landing) =>
  laneFromFarEnd(landing)
    .find((hex) => landing.grid.getTile(hex).state !== State.BLOCKED)
    ?.getId()

// The one of the six directions that points from one tile to another.
const directionTo = (from: Hex, to: Hex): number => {
  const origin = new Hex(0, 0, 0)
  const towards = (direction: number): number => {
    const { q, r, s } = origin.neighbor(direction)
    return q * (to.q - from.q) + r * (to.r - from.r) + s * (to.s - from.s)
  }
  return [...DIRECTIONS].sort((a, b) => towards(b) - towards(a))[0]!
}

// Slides away from the unit, tile by tile, as far as there is ground.
const slidAway: LandingRule = ({ grid, unit, target, tiles = 0 }) => {
  if (!target) return undefined
  const direction = directionTo(grid.getHexById(unit.tile), grid.getHexById(target.tile))
  let at = grid.getHexById(target.tile)
  for (let step = 0; step < tiles; step++) {
    if (groundAt(grid, at.neighbor(direction)) === undefined) break
    at = at.neighbor(direction)
  }
  return tileAt(grid, at)
}

// The throw carries the target into the nearest enemy behind it, near it and
// roughly in line with the throw. With nobody there the target lands `tiles` back,
// or short of it at the edge of the board, and stays where a wall is in the way.
const thrownBack: LandingRule = (landing) => {
  const { grid, unit, target, others, within = 0, tiles = 0, angle = 0 } = landing
  if (!target) return undefined
  const from = grid.getHexById(unit.tile)
  const at = grid.getHexById(target.tile)
  const line = [at.q - from.q, at.r - from.r, at.s - from.s] as const
  const inLine = ({ q, r, s }: Hex): number => {
    const off = [q - at.q, r - at.r, s - at.s] as const
    const dot = off.reduce((sum, value, i) => sum + value * line[i]!, 0)
    return dot / (Math.hypot(...off) * Math.hypot(...line))
  }
  const behind = enemiesOf(unit, others)
    .map((other) => grid.getHexById(other.tile))
    .filter(
      (hex) =>
        !hex.equals(at) &&
        hex.distance(at) <= within &&
        inLine(hex) >= Math.cos((angle * Math.PI) / 180),
    )
    .sort((a, b) => a.distance(at) - b.distance(at) || inLine(b) - inLine(a))
  if (behind[0]) return behind[0].getId()
  const direction = directionTo(from, at)
  let back = at
  for (let step = 0; step < tiles; step++) {
    if (!grid.getTileOrUndefined(back.neighbor(direction))) break
    back = back.neighbor(direction)
  }
  return back.equals(at) ? undefined : groundAt(grid, back)
}

// Knocked back to its own side: the nearest ground straight behind it, else
// further and further round to either side, its own right first.
const backToOwnSide: LandingRule = ({ grid, target }) => {
  if (!target) return undefined
  const at = grid.getHexById(target.tile)
  const back = facing(target.team) + 3
  const stepped = (hex: Hex, direction: number, tiles: number): Hex =>
    tiles ? stepped(hex.neighbor(direction), direction, tiles - 1) : hex
  for (let ring = 1; ring <= 8; ring++) {
    for (let round = 0; round <= ring; round++) {
      const straightBack = stepped(at, back, ring - round)
      const ground = firstGround(
        [-1, 1].map((side) => groundAt(grid, stepped(straightBack, back + side, round))),
      )
      if (ground !== undefined) return ground
    }
  }
  return undefined
}

/* The tiles not in `taken` with the most of `foes` within `reach` tiles: of those
 * those that have the enemy the unit is fighting among them, then the tile of a
 * lone enemy, then those at the smallest angle from straight ahead. */
function bestTiles(
  grid: Grid,
  unit: Standing,
  foes: readonly Standing[],
  reach: number,
  taken: ReadonlySet<number> = new Set(),
): number[] {
  const from = grid.getHexById(unit.tile)
  const spots = foes.map((foe) => grid.getHexById(foe.tile))
  const fighting = foes.findIndex((foe) => foe.number === unit.fights)
  const target = spots[fighting]
  const score = (hex: Hex): number[] => {
    const caught = spots.filter((spot) => spot.distance(hex) <= reach)
    const catches = target !== undefined && target.distance(hex) <= reach
    const lone = caught.length === 1 && caught[0]!.equals(hex)
    const ahead = (depth(hex, unit.team) - depth(from, unit.team)) / (hex.distance(from) || 1)
    return [caught.length, Number(catches), Number(lone), ahead]
  }
  const compare = (a: number[], b: number[]): number => {
    const at = a.findIndex((value, i) => value !== b[i])
    return at < 0 ? 0 : b[at]! - a[at]!
  }
  const ranked = grid
    .getAllTiles()
    .filter((tile) => !isWall(tile.state) && !taken.has(tile.hex.getId()))
    .map(({ hex }) => ({ hex, score: score(hex) }))
    .filter((spot) => spot.score[0]! > 0)
    .sort((a, b) => compare(a.score, b.score))
  return ranked
    .filter((spot) => compare(ranked[0]!.score, spot.score) === 0)
    .map(({ hex }) => hex.getId())
}

export const bestTile = (...spot: Parameters<typeof bestTiles>): number | undefined =>
  bestTiles(...spot)[0]

// Whether several tiles are the best alike.
export const isBestTileTied = (landing: Landing): boolean =>
  bestTiles(landing.grid, landing.unit, counted(landing), landing.within ?? -1, landing.taken)
    .length > 1

const counted = ({ unit, others }: Landing): Standing[] =>
  enemiesOf(unit, others).filter((foe) => !foe.uncounted)

const intoBestTile: LandingRule = (landing) =>
  bestTile(landing.grid, landing.unit, counted(landing), landing.within ?? -1)

const LANDINGS: Readonly<Record<LandingWord, LandingRule>> = {
  'beside-target': besideTarget,
  'thrown-back': thrownBack,
  densest: intoBestTile,
  'lane-end': farEndOfLane,
  'lane-ground': farGroundOfLane,
  mirror: mirrored,
  ahead: straightAhead,
  away: slidAway,
  'own-side': backToOwnSide,
  'beside-puller': pulledBeside,
  'onto-target': ontoOrShort,
  'past-target': pastTarget,
}

export const landingTile = (to: LandingWord, landing: Landing): number | undefined =>
  LANDINGS[to](landing)

// The walls that fallen rocks make.
export const wallsOf = (rocks: boolean, team: Team): MapConfig['grid'] =>
  rocks ? rocksOf(team) : []

type Arrival = Landing & { else?: ArrivalWord | 'taken' | number }

// The tiles round the hero in the order of `places`, which count clockwise from
// straight ahead, `null` being its own tile.
const placesRound = ({ grid, unit, places = [] }: Landing): (number | undefined)[] => {
  const hex = grid.getHexById(unit.tile)
  return places.map((turn) =>
    groundAt(grid, turn === null ? hex : hex.neighbor(facing(unit.team) + turn)),
  )
}

// The free tile furthest the way the unit faces, or furthest behind it, in the
// nearest ring that has one. Equally far ones go by a side of the board, the
// same for both teams.
const nearestFree =
  (way: 'ahead' | 'behind') =>
  ({ grid, unit, taken }: Landing): number | undefined => {
    const from = grid.getHexById(unit.tile)
    const far = (hex: Hex): number => depth(hex, unit.team) * (way === 'ahead' ? 1 : -1)
    for (let ring = 1; ring <= 8; ring++) {
      const [free] = tilesAround(grid, from, ring, DIRECTIONS)
        .filter((hex) => groundAt(grid, hex) !== undefined && !taken.has(hex.getId()))
        .sort((a, b) => far(b) - far(a) || b.s - a.s)
      if (free) return free.getId()
    }
    return unit.tile
  }

const straightInFront = ({ grid, unit }: Landing): number =>
  tileAt(grid, grid.getHexById(unit.tile).neighbor(facing(unit.team))) ?? unit.tile

const ownTile = ({ unit }: Landing): number => unit.tile

const amongEnemies = (landing: Landing): number | undefined =>
  bestTile(landing.grid, landing.unit, counted(landing), landing.within ?? -1, landing.taken)

// In front of the hero while the enemy it fights is next to that tile, else round
// behind that enemy.
const frontOrFlank = (landing: Landing): number | undefined => {
  const { grid, unit, others, within = -1 } = landing
  const front = straightInFront(landing)
  const target = others.find((other) => other.number === unit.fights)
  if (!target) return front
  const { tile } = target
  const isBeside = grid.getHexById(tile).distance(grid.getHexById(front)) <= within
  return isBeside ? front : nearestFree('ahead')({ ...landing, unit: { ...unit, tile } })
}

const shortOfTarget = ({ grid, unit, target }: Landing): number | undefined => {
  if (!target) return undefined
  const hex = grid.getHexById(target.tile)
  return tileAt(grid, hex.neighbor(directionTo(hex, grid.getHexById(unit.tile))))
}

// The first free place, else what `else` says: a place taken by another too, a
// place whatever is on it, or another rule.
const inPlaces = (arrival: Arrival): number | undefined => {
  const { grid, unit, taken, else: other } = arrival
  const around = placesRound(arrival)
  const free = firstFree(around, taken)
  if (free !== undefined || other === undefined) return free
  if (other === 'taken') return firstGround(around)
  if (typeof other === 'number')
    return tileAt(grid, grid.getHexById(unit.tile).neighbor(facing(unit.team) + other))
  return ARRIVALS[other](arrival)
}

const ARRIVALS: Readonly<Record<ArrivalWord, (arrival: Arrival) => number | undefined>> = {
  'target-tile': ({ target }) => target?.tile,
  front: straightInFront,
  'front-or-flank': frontOrFlank,
  'short-of-target': shortOfTarget,
  'own-tile': ownTile,
  'nearest-ahead': nearestFree('ahead'),
  'nearest-behind': nearestFree('behind'),
  places: inPlaces,
  densest: amongEnemies,
}

/* Where a unit a hero brings joins the battle, or undefined where it finds no
 * place. */
export const arrivalTile = (to: ArrivalWord, arrival: Arrival): number | undefined =>
  ARRIVALS[to](arrival)
