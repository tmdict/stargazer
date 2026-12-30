/* Whom a hero picks, and whom an effect on a group reaches. The hero's own
 * skill file answers where it names somebody, on a board that holds only the
 * units the pick can fall on. FINDERS holds the picks no skill file names. */

import { setCharacterOnTile } from '@/lib/characters/character'
import { addCompanionLink, companionIdsOf } from '@/lib/characters/companion'
import { UNIT_LOOKUPS, unitData } from '@/lib/characters/unitData'
import { Grid, type GridTile } from '@/lib/grid'
import { Hex } from '@/lib/hex'
import type { MapConfig } from '@/lib/maps'
import { getCharacterSkill, hasSkill, SkillManager } from '@/lib/skills/skill'
import {
  CANNOT_BE_PICKED,
  namedTiles,
  PICKED_LAST,
  targetable,
  type PickCheck,
  type Protection,
} from '@/lib/skills/utils/check'
import { mirrorHex } from '@/lib/skills/utils/symmetry'
import { FULL_GRID } from '@/lib/types/grid'
import type { SlotKey } from '@/lib/types/skill'
import { isWall } from '@/lib/types/state'
import { Team } from '@/lib/types/team'
import { attacked } from './attack'
import { bestTile, depth, facing } from './landing'
import { CANNOT_BE_COUNTED, CANNOT_BE_MOVED } from './protection'
import { quickSort } from './sort'
import type { GroupWord, OpeningEffect, PickRule, PickWord } from './table'

interface Standing {
  id: number
  team: Team
  tile: number
  start: number
  // Its place in the order units act in, which settles ties. Lists of units come in
  // that order.
  number: number
  range: number
  // The number of the enemy it is fighting, once it has had its first turn.
  fights?: number
}

// Whether one of these protections keeps the picking hero off a unit.
type Keeps<T> = (unit: T, types: readonly Protection[]) => boolean

/* Whom a pick passes over: what the hero's skill file says where that names the
 * pick, else the hero's own rule. */
export const checkOf = (id: number, { by, side, passesOver }: PickRule): PickCheck | undefined => {
  if (by) {
    if (passesOver === 'nobody') return undefined
    if (passesOver === 'unmovable') return { side: side ?? 'enemy', passesOver: CANNOT_BE_MOVED }
    // A pick of everybody in an area leaves nobody for last, and one by thirds weighs
    // that against the third.
    if (by === 'densest') return { side: 'enemy', passesOver: CANNOT_BE_COUNTED }
    if (by === 'lane' || by === 'thirds') return { side: 'enemy', passesOver: CANNOT_BE_PICKED }
    return targetable(side ?? 'enemy')
  }
  const own = getCharacterSkill(id)?.check
  return own && (!side || side === own.side) ? own : undefined
}

// The board a rule looks at.
interface Board<T> {
  map: MapConfig
  grid: Grid
  unit: T
  units: readonly T[]
  hexOf: (unit: T) => Hex
  keeps: Keeps<T>
}

type Finder = <T extends Standing>(board: Board<T>, rule: PickRule) => (T | undefined)[]

const allies = <T extends Standing>({ unit, units }: Board<T>): T[] =>
  units.filter((other) => other.team === unit.team && other !== unit)
const enemies = <T extends Standing>({ unit, units }: Board<T>): T[] =>
  units.filter((other) => other.team !== unit.team)

// The ally on the tile `turn` steps clockwise from straight ahead.
const allyBeside = <T extends Standing>(board: Board<T>, turn: number): T | undefined => {
  const hex = board.hexOf(board.unit).neighbor(facing(board.unit.team) + turn)
  return allies(board).find((other) => board.hexOf(other).equals(hex))
}

const inLaneAhead = <T extends Standing>(board: Board<T>): T[] => {
  const own = board.hexOf(board.unit)
  const forward = board.unit.team === Team.ALLY ? 1 : -1
  const ahead = (other: T): number => (board.hexOf(other).q - own.q) * forward
  return enemies(board)
    .filter((other) => board.hexOf(other).s === own.s && ahead(other) > 0)
    .sort((a, b) => ahead(a) - ahead(b))
}

const within = <T extends Standing>(board: Board<T>, centre: Hex, tiles = -1): T[] =>
  enemies(board).filter((other) => board.hexOf(other).distance(centre) <= tiles)

const nearest = <T extends Standing>(board: Board<T>, units: readonly T[]): T | undefined => {
  const own = board.hexOf(board.unit)
  return [...units].sort((a, b) => board.hexOf(a).distance(own) - board.hexOf(b).distance(own))[0]
}

interface Rating {
  wanted: boolean
  // It is picked only when nobody else is left.
  last: boolean
  score: number
}

// Whether a unit takes the place of the best one before it. Between one that is
// wanted but picked last and one that is neither, the first to act stays.
const isBetter = (next: Rating, best: Rating): boolean => {
  if (best.wanted && !next.wanted) return false
  if (next.last && !best.last) return false
  return next.score > best.score || next.wanted !== best.wanted || next.last !== best.last
}

// Of the enemies clockwise round the hero, counted from the left of the board: one
// out of the first third, one out of the last, then one out of the middle. In each
// it is the enemy the hero is fighting, else the nearest. Those an area doesn't
// count are in no third.
const oneOfEachThird: Finder = (board) => {
  const own = board.hexOf(board.unit)
  const angle = (enemy: typeof board.unit): number => {
    const { q, r } = board.hexOf(enemy)
    return Math.atan2(1.5 * (own.r - r), Math.sqrt(3) * (q - own.q + (r - own.r) / 2))
  }
  const row = quickSort(
    enemies(board).filter((other) => !board.keeps(other, CANNOT_BE_COUNTED)),
    (a, b) => angle(a) - angle(b) > 1e-6,
  )
  const taken: (typeof board.unit)[] = []
  const share = (test: (part: number) => boolean) => {
    const rate = (other: typeof board.unit): Rating => ({
      wanted: row.includes(other) && test((row.indexOf(other) + 1) / row.length),
      last: board.keeps(other, PICKED_LAST),
      score: other.number === board.unit.fights ? Infinity : -board.hexOf(other).distance(own),
    })
    const left = enemies(board).filter((other) => !taken.includes(other))
    if (left.length) taken.push(left.reduce((a, b) => (isBetter(rate(b), rate(a)) ? b : a)))
  }
  share((part) => part <= 1 / 3)
  share((part) => part > 2 / 3)
  share((part) => part > 1 / 3 && part <= 2 / 3)
  return taken
}

// The mark flies past the mirrored tile, to the same far end of the board from
// either side, so it goes to the enemy furthest towards that end. Of two equally
// far ones it is the one further back.
const farSide: Finder = (board, { tiles = 0 }) => {
  const mirror = mirrorHex(board.hexOf(board.unit))
  const from = (hex: Hex): number => {
    const [q, r] = [hex.q - mirror.q - tiles, hex.r - mirror.r + tiles]
    return q * q + r * r + q * r
  }
  return [
    enemies(board)
      .reverse()
      .sort((a, b) => from(board.hexOf(a)) - from(board.hexOf(b)))[0],
  ]
}

const FINDERS: Readonly<Record<PickWord, Finder>> = {
  // At the front the first to act of the row nearest the other team, at the back
  // whoever is on the tile furthest back.
  order: (board, { side, rearmost }) => {
    const row = side === 'ally' ? allies(board) : enemies(board)
    const ahead = ({ tile, team }: Standing): number =>
      rearmost ? tile * (team === Team.ALLY ? -1 : 1) : depth(board.grid.getHexById(tile), team)
    return row.sort((a, b) => ahead(b) - ahead(a)).slice(0, 1)
  },
  'attack-target': (board, { within: reach = Infinity, orNearest }) => {
    const target =
      attacked(board.grid, board.unit, board.units) ??
      (orNearest ? nearest(board, enemies(board)) : undefined)
    const near = target && board.hexOf(target).distance(board.hexOf(board.unit)) <= reach
    return near ? [target] : []
  },
  nearest: (board, { within: reach }) => [
    nearest(board, within(board, board.hexOf(board.unit), reach)),
  ],
  lane: (board, { rearmost }) => {
    const lane = inLaneAhead(board)
    return rearmost ? lane.reverse() : lane
  },
  // One ally for each list of places round the hero, on the first that has one.
  places: (board, { places = [] }) =>
    places.map((turns) => {
      for (const turn of turns) {
        const ally = allyBeside(board, turn)
        if (ally) return ally
      }
    }),
  densest: (board, { within: reach = -1 }) => {
    const tile = bestTile(board.grid, board.unit, enemies(board), reach)
    return tile === undefined ? [] : within(board, board.grid.getHexById(tile), reach)
  },
  // The allies on the tiles its skill marks, in the skill's order.
  marked: (board) =>
    markedTiles(board).map((tile) => allies(board).find((ally) => ally.tile === tile)),
  'far-side': farSide,
  thirds: oneOfEachThird,
  // The named teammate, where it stands on a tile the skill marks.
  partner: (board, { partner }) => {
    const marked = markedTiles(board)
    return allies(board).filter(
      (ally) => unitData(ally.id)?.name === partner && marked.includes(ally.tile),
    )
  },
}

/* The map with everyone on it, for what goes by whom a hero fights: the way to an
 * enemy leads round the others. A rock stays a wall with a unit on it. A tile
 * shows one unit, so where a pull has gathered several, it is the last of them. */
export function peopledGrid(map: MapConfig, units: readonly Standing[]): Grid {
  const grid = new Grid(FULL_GRID, map)
  for (const { tile, id, team, number } of units) {
    const under = grid.getTileById(tile)
    const { state } = under
    setCharacterOnTile(under, id, team)
    under.order = number
    if (isWall(state)) under.state = state
  }
  return grid
}

/* A tile shows one unit, but a skill has to find everyone on it. The others there
 * get a tile of their own at the same place, with a number between that tile's and
 * the next, so that tile numbers still run from a team's front to its back. */
function everyoneOn<T extends Standing>(
  grid: Grid,
  units: readonly T[],
): { crowd: Grid; at: ReadonlyMap<number, T> } {
  const at = new Map<number, T>()
  const extra = new Map<number, GridTile>()
  for (const unit of units) {
    if (!at.has(unit.tile)) {
      at.set(unit.tile, unit)
      continue
    }
    const under = grid.getTileById(unit.tile)
    const { q, r, s } = under.hex
    const id = unit.tile + (unit.number / 1000) * (unit.team === Team.ALLY ? -1 : 1)
    const { id: characterId, team, number: order } = unit
    at.set(id, unit)
    extra.set(id, { ...under, hex: new Hex(q, r, s, id), characterId, team, order })
  }
  if (!extra.size) return { crowd: grid, at }
  const crowd = Object.create(grid) as Grid
  crowd.getAllTiles = () => [...grid.getAllTiles(), ...extra.values()]
  crowd.getTileById = (id) => extra.get(id) ?? grid.getTileById(id)
  crowd.getHexById = (id) => extra.get(id)?.hex ?? grid.getHexById(id)
  return { crowd, at }
}

// What a rule can ask of a board besides the units it picks among.
interface Around<T> {
  // Those who stand in the way of whom the hero goes for.
  blocking?: readonly T[]
  keeps?: Keeps<T>
}

function boardOf<T extends Standing>(
  map: MapConfig,
  unit: T,
  units: readonly T[],
  {
    blocking = units,
    fromStart = false,
    keeps = () => false,
  }: Around<T> & { fromStart?: boolean } = {},
): Board<T> {
  const placedAt = (other: T): T => (fromStart ? { ...other, tile: other.start } : other)
  const placed = units.map(placedAt)
  const at = placed[units.indexOf(unit)] ?? placedAt(unit)
  const grid = peopledGrid(map, [...blocking.map(placedAt), at])
  return {
    map,
    grid,
    unit: at,
    units: placed,
    hexOf: (other) => grid.getHexById(other.tile),
    keeps: (other, types) => keeps(units[placed.indexOf(other)] ?? unit, types),
  }
}

// What the hero's own skill file says on this board, as tiles. A skill that brings
// companions would place new ones as it starts, so it is asked as it goes on, with
// those on the board as its own.
function askSkill<T extends Standing>(
  { grid, unit, units }: Board<T>,
  answer: (skills: SkillManager) => readonly number[],
): readonly number[] {
  const { id, tile: hexId, team } = unit
  if (!hasSkill(id)) return []
  const skillManager = new SkillManager(UNIT_LOOKUPS)
  const companions = companionIdsOf(id)
  if (companions.length) {
    for (const other of units) {
      if (other.team === team && companions.includes(other.id)) {
        addCompanionLink(grid, id, other.id, team)
      }
    }
    const ctx = { grid, hexId, team, characterId: id, skillManager, lookups: UNIT_LOOKUPS }
    getCharacterSkill(id)?.onUpdate?.(ctx)
  } else skillManager.activateCharacterSkill(id, hexId, team, grid)
  return answer(skillManager)
}

/* The enemy among `units` that a unit fights from its turn on, by its number. */
export const foughtBy = <T extends Standing>(
  map: MapConfig,
  unit: T,
  units: readonly T[],
  around: Around<T>,
): number | undefined => {
  const board = boardOf(map, unit, units, around)
  return attacked(board.grid, board.unit, board.units)?.number
}

/* The units `unit` picks among `units`, its first pick first. */
export function picksOf<T extends Standing>(
  map: MapConfig,
  unit: T,
  units: readonly T[],
  rule: PickRule,
  around: Around<T> = {},
): T[] {
  const board = boardOf(map, unit, units, { ...around, fromStart: rule.start })
  const original = (found: T | undefined): T[] => {
    const at = found ? board.units.indexOf(found) : -1
    return at < 0 ? [] : [units[at]!]
  }
  if (rule.by) return FINDERS[rule.by](board, rule).flatMap(original)

  // The unit comes after those who share its tile: they are the nearest to it.
  const everyone = [...board.units.filter((other) => other !== board.unit), board.unit]
  const { crowd, at } = everyoneOn(peopledGrid(map, [...everyone].reverse()), everyone)
  const tiles = askSkill({ ...board, grid: crowd }, (skills) => {
    const named = namedTiles(skills.getSkillTarget(unit.id, unit.team))
    return named.length ? named : skills.getSkillBadges().map((badge) => badge.hexId)
  })
  return tiles
    .map((tile) => at.get(tile))
    .filter((other) => !rule.side || (rule.side === 'ally') === (other?.team === unit.team))
    .flatMap(original)
}

interface Group<T> {
  // The units the hero picked before.
  picks: readonly T[]
  effect: OpeningEffect
  ruleOfPick: (hero: string, slot: SlotKey) => PickRule
}
type GroupRule = <T extends Standing>(board: Board<T>, group: Group<T>) => T[]

const enemiesMarked = <T extends Standing>(board: Board<T>): T[] => {
  const marked = markedTiles(board)
  return enemies(board).filter((other) => marked.includes(other.tile))
}
const aroundPicks: GroupRule = (board, { picks, effect }) => {
  const middles = [board.unit, ...picks].map(board.hexOf)
  return enemies(board).filter((other) =>
    middles.some((hex) => hex.distance(board.hexOf(other)) <= (effect.within ?? -1)),
  )
}

const alike = <T extends Standing>(board: Board<T>): T[] => {
  const name = unitData(board.unit.id)?.name
  return board.units.filter((other) => unitData(other.id)?.name === name)
}

const GROUPS: Readonly<Record<GroupWord, GroupRule>> = {
  around: (board, { effect }) => within(board, board.hexOf(board.unit), effect.within),
  'around-picks': aroundPicks,
  everyone: ({ units }) => [...units],
  enemies: (board) => enemies(board),
  allies: ({ unit, units }) => units.filter((other) => other.team === unit.team),
  lane: (board) => inLaneAhead(board),
  'marked-enemies': (board) => enemiesMarked(board),
  // Tiles that both sides mark count once, for the one who marks them first.
  'marked-once': (board) => {
    const first = alike(board)[0]!
    const fallen = first === board.unit ? [] : markedTiles({ ...board, unit: first })
    return onMarked(board).filter((other) => !fallen.includes(other.tile))
  },
  'other-picks': (_board, { picks }) => picks.slice(1),
  // Everyone but this hero, on either side, and whom each of them picks.
  outsiders: (board, { effect, ruleOfPick }) => {
    const name = unitData(board.unit.id)!.name
    const rule = effect.pickOf ? ruleOfPick(name, effect.pickOf) : {}
    const spared = alike(board).flatMap((one) => [
      one,
      ...picksOf(board.map, one, board.units, rule),
    ])
    return board.units.filter((other) => !spared.includes(other))
  },
}

const onMarked = <T extends Standing>(board: Board<T>): T[] => {
  const marked = markedTiles(board)
  return board.units.filter((other) => marked.includes(other.tile))
}

const markedTiles = <T extends Standing>(board: Board<T>): readonly number[] =>
  askSkill(board, (skills) => skills.getMarkedTiles(board.unit.id, board.unit.team))

/* The units an effect on a group reaches: those the hero's rule names, or
 * those on the tiles its skill marks. */
export function groupOf<T extends Standing>(
  map: MapConfig,
  effect: OpeningEffect,
  unit: T,
  units: readonly T[],
  picks: readonly T[],
  ruleOfPick: Group<T>['ruleOfPick'],
): T[] {
  const board = boardOf(map, unit, units)
  const { who, ranged, sparesPicks } = effect
  const reached = who ? GROUPS[who](board, { picks, effect, ruleOfPick }) : onMarked(board)
  return reached.filter(
    (other) => (!ranged || other.range > 1) && (!sparesPicks || !picks.includes(other)),
  )
}
