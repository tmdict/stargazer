/* Whom a hero picks, and whom an effect on a group reaches. The hero's own
 * skill file answers where it names somebody, on a board that holds only the
 * units the pick can fall on. FINDERS holds the picks no skill file names. */

import { getOpposingTeam, setCharacterOnTile } from '@/lib/characters/character'
import { addCompanionLink, companionIdsOf } from '@/lib/characters/companion'
import { UNIT_LOOKUPS, unitData } from '@/lib/characters/unitData'
import { Grid } from '@/lib/grid'
import type { Hex } from '@/lib/hex'
import type { MapConfig } from '@/lib/maps'
import { getCharacterSkill, hasSkill, SkillManager } from '@/lib/skills/skill'
import { namedTiles, targetable, type PickCheck } from '@/lib/skills/utils/check'
import { mirrorHex } from '@/lib/skills/utils/symmetry'
import { FULL_GRID } from '@/lib/types/grid'
import type { SlotKey } from '@/lib/types/skill'
import { isWall } from '@/lib/types/state'
import { Team } from '@/lib/types/team'
import { attacked } from './attack'
import { bestTile, facing } from './landing'
import { frontToBack } from './order'
import { CANNOT_BE_MOVED } from './protection'
import type { GroupWord, OpeningEffect, PickRule, PickWord } from './table'

interface Standing {
  id: number
  team: Team
  tile: number
  start: number
  range: number
}

/* Whom a pick passes over: what the hero's skill file says where that names the
 * pick, else the entry's rule. */
export const checkOf = (id: number, { by, side, passesOver }: PickRule): PickCheck | undefined => {
  if (by) {
    if (passesOver === 'nobody') return undefined
    if (passesOver === 'unmovable') return { side: side ?? 'enemy', passesOver: CANNOT_BE_MOVED }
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
}

type Finder = <T extends Standing>(board: Board<T>, rule: PickRule) => (T | undefined)[]

const allies = <T extends Standing>({ unit, units }: Board<T>): T[] =>
  frontToBack(units, unit.team).filter((other) => other !== unit)
const enemies = <T extends Standing>({ unit, units }: Board<T>): T[] =>
  frontToBack(units, getOpposingTeam(unit.team))

// The ally on the tile `turn` steps clockwise from straight ahead.
const allyBeside = <T extends Standing>(board: Board<T>, turn: number): T | undefined => {
  const hex = board.hexOf(board.unit).neighbor(facing(board.unit.team) + turn)
  return allies(board).find((other) => board.hexOf(other).equals(hex))
}

const inLaneAhead = <T extends Standing>(board: Board<T>): T[] => {
  const own = board.hexOf(board.unit)
  const forward = board.unit.team === Team.ALLY ? 1 : -1
  return enemies(board).filter((other) => {
    const hex = board.hexOf(other)
    return hex.s === own.s && (hex.q - own.q) * forward > 0
  })
}

const within = <T extends Standing>(board: Board<T>, centre: Hex, tiles = -1): T[] =>
  enemies(board).filter((other) => board.hexOf(other).distance(centre) <= tiles)

const nearest = <T extends Standing>(board: Board<T>, units: readonly T[]): T | undefined => {
  const own = board.hexOf(board.unit)
  return [...units].sort((a, b) => board.hexOf(a).distance(own) - board.hexOf(b).distance(own))[0]
}

// Of the enemies from the hero's left to its right: one out of the left third, one
// out of the right third, then one out of the middle. In each it is the enemy the
// hero is fighting, else the nearest.
const oneOfEachThird: Finder = (board) => {
  const own = board.hexOf(board.unit)
  const front = own.neighbor(facing(board.unit.team))
  const angle = (hex: Hex): number => {
    const [ax, ay] = plane(front, own)
    const [bx, by] = plane(hex, own)
    return Math.atan2(ax * by - ay * bx, ax * bx + ay * by)
  }
  const row = enemies(board).sort((a, b) => angle(board.hexOf(b)) - angle(board.hexOf(a)))
  const fighting = attacked(board.grid, board.unit, board.units)
  const taken: (typeof board.unit)[] = []
  const share = (test: (part: number) => boolean) => {
    const left = enemies(board).filter((other) => !taken.includes(other))
    const third = left.filter((other) => test((row.indexOf(other) + 1) / row.length))
    const from = third.length ? third : left
    const picked = from.find((other) => other === fighting) ?? nearest(board, from)
    if (picked) taken.push(picked)
  }
  share((part) => part <= 1 / 3)
  share((part) => part > 2 / 3)
  share((part) => part > 1 / 3 && part <= 2 / 3)
  return taken
}

// A tile's place on a flat board, x to the right and y up, from another tile.
const plane = (hex: Hex, from: Hex): [number, number] => {
  const [q, r] = [hex.q - from.q, hex.r - from.r]
  return [Math.sqrt(3) * (q + r / 2), -1.5 * r]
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
  order: (board, { side, rearmost }) => {
    const row = side === 'ally' ? allies(board) : enemies(board)
    return [rearmost ? row.at(-1) : row[0]]
  },
  'attack-target': (board, { within: reach = Infinity }) => {
    const target = attacked(board.grid, board.unit, board.units)
    const near = target && board.hexOf(target).distance(board.hexOf(board.unit)) <= reach
    return near ? [target] : []
  },
  // The nearest, or the `nth` nearest where there are as many.
  nearest: (board, { within: reach, nth = 1 }) => {
    let left = within(board, board.hexOf(board.unit), reach)
    let found: (typeof board)['unit'] | undefined
    for (let turn = 0; turn < nth && left.length; turn++) {
      const next = nearest(board, left)
      found = turn === nth - 1 ? next : (found ?? next)
      left = left.filter((other) => other !== next)
    }
    return [found]
  },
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
  for (const { tile, id, team } of units) {
    const under = grid.getTileById(tile)
    const { state } = under
    setCharacterOnTile(under, id, team)
    if (isWall(state)) under.state = state
  }
  return grid
}

function boardOf<T extends Standing>(
  map: MapConfig,
  unit: T,
  units: readonly T[],
  fromStart = false,
): Board<T> {
  const tileOf = (other: T) => (fromStart ? other.start : other.tile)
  const placed = units.map((other) => (fromStart ? { ...other, tile: other.start } : other))
  const at = placed[units.indexOf(unit)] ?? { ...unit, tile: tileOf(unit) }
  const grid = peopledGrid(map, [...placed, at])
  return { map, grid, unit: at, units: placed, hexOf: (other) => grid.getHexById(other.tile) }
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

/* The units `unit` picks among `units`, its first pick first. */
export function picksOf<T extends Standing>(
  map: MapConfig,
  unit: T,
  units: readonly T[],
  rule: PickRule,
): T[] {
  const board = boardOf(map, unit, units, rule.start)
  const original = (found: T | undefined): T[] => {
    const at = found ? board.units.indexOf(found) : -1
    return at < 0 ? [] : [units[at]!]
  }
  if (rule.by) return FINDERS[rule.by](board, rule).flatMap(original)

  // The first of `from` on each tile the skill names. The board shows it that one.
  const ask = (from: readonly T[]): T[] => {
    const grid = peopledGrid(map, [...from].reverse())
    const tiles = askSkill({ ...board, grid }, (skills) => {
      const named = namedTiles(skills.getSkillTarget(unit.id, unit.team))
      return named.length ? named : skills.getSkillBadges().map((badge) => badge.hexId)
    })
    return tiles.flatMap((tile) => from.find((other) => other.tile === tile) ?? [])
  }
  // The unit comes after those who share its tile: they are the nearest to it.
  const others = board.units.filter((other) => other !== board.unit)
  let left = [...(rule.rearmost ? others.reverse() : others), board.unit]
  // A skill that says how many it picks is asked for them one by one, so that two
  // can come off one tile.
  const count = getCharacterSkill(unit.id)?.picks
  const picks = count ? [] : ask(left)
  for (let nth = 0; nth < (count ?? 0); nth++) {
    const [next] = ask(left)
    if (!next) break
    picks.push(next)
    left = left.filter((other) => other !== next)
  }
  return picks
    .filter((other) => !rule.side || (rule.side === 'ally') === (other.team === unit.team))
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
