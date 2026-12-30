/* Plays the start of a battle in steps, on a copy of the board. It changes
 * nothing it is given, and words nothing: a step says who did what to whom, and
 * the board as it stands after it. What a skill does later waits in a queue by
 * its time. */

import { heroOf, unitData, unitRange } from '@/lib/characters/unitData'
import { COMPANION_ID_OFFSET } from '@/lib/characters/unitIds'
import { Grid } from '@/lib/grid'
import type { MapConfig } from '@/lib/maps'
import {
  CANNOT_BE_PICKED,
  pickChecked,
  targetable,
  type Protection,
} from '@/lib/skills/utils/check'
import { FULL_GRID } from '@/lib/types/grid'
import type { SlotKey } from '@/lib/types/skill'
import { Team } from '@/lib/types/team'
import { arrivalTile, besideTarget, isBestTileTied, landingTile, wallsOf } from './landing'
import { openingOrder } from './order'
import { checkOf, foughtBy, groupOf, peopledGrid, picksOf } from './picks'
import {
  CANNOT_BE_CONTROLLED,
  CANNOT_BE_COUNTED,
  CANNOT_BE_HURT,
  CANNOT_BE_MOVED,
} from './protection'
import { cutSlide, planStep, slidePath, walkStep, type Slide } from './slide'
import { summonOf } from './summons'
import {
  STAGES,
  type Need,
  type OpeningAnswer,
  type OpeningCast,
  type OpeningEffect,
  type OpeningTable,
  type OpeningWait,
  type PickRule,
  type Receiver,
  type Stop,
} from './table'

export const FULL_ENERGY = 1000

export interface PlacedUnit {
  id: number
  team: Team
  tile: number
  // The skill mode the hero is set to, where it has several.
  mode?: string
}

/* What keeps a unit from acting, moving or using a skill. `box`: its own side's
 * stop. */
export type Hindrance =
  { kind: 'hold' | 'silence' | 'ban' } | { kind: 'stop'; type: Stop; box: boolean }

/* A unit during the opening, named by its number in the order, since the same
 * id can stand on the board more than once. */
export interface OpeningUnit extends PlacedUnit {
  number: number
  start: number
  protections: readonly { type: Protection; until: number | null }[]
  hindrances: readonly Hindrance[]
  // Nobody can pick, hurt or move it.
  untouched?: true
}

/* A unit an effect did not reach, and the protection that kept it away. */
export interface Spared {
  unit: number
  type: Protection
}

interface Reached {
  units: number[]
  spared: Spared[]
}

type Happening =
  | { kind: 'pick'; units: number[] }
  | { kind: 'move'; beside: number | null }
  | { kind: 'protect'; units: number[]; type: Protection; seconds: number | null }
  | ({ kind: 'pull' | 'push' | 'swap' | 'hit' } & Reached)
  | ({ kind: 'hold' | 'silence'; seconds: number | null } & Reached)
  | ({ kind: 'stop'; seconds: number; type: Stop } & Reached)
  | { kind: 'ban'; units: number[]; seconds: number | null }
  | { kind: 'range'; units: number[]; amount: number; seconds: number | null }
  | { kind: 'energy'; units: number[]; amount: number }
  | { kind: 'summon'; units: number[] }
  | { kind: 'area' | 'seal'; seconds: number | null }

export type OpeningEvent = Happening & {
  // The skill it comes from, where another set it off.
  slot?: SlotKey
  // The level of that skill, when not the first.
  level?: number
}

export interface OpeningStep {
  // Before anyone's first turn, on the first turns, or seconds into the battle.
  when: 'before' | 'turn' | number
  unit: number
  slot: SlotKey
  events: OpeningEvent[]
  passedOver: Spared[]
  moves: { unit: number; from: number; to: number }[]
  board: OpeningUnit[]
}

/* Why a skill did nothing. `later`: it depends on who is near by the time
 * a held-back first turn comes. */
type Reason = Need | 'energy' | 'banned' | 'later'

export type OpeningNote =
  | { kind: 'nothing'; units: number[] }
  // Those whose skills went ahead and reached nobody.
  | { kind: 'missed'; units: number[] }
  | { kind: 'unread'; units: number[] }
  | { kind: 'waits'; unit: number; slot: SlotKey; for: OpeningWait['waits'] }
  | { kind: 'pushed'; unit: number }
  // Its spot is one of several as good.
  | { kind: 'tied'; unit: number }
  | {
      kind: 'left-out'
      unit: number
      slot: SlotKey
      reason: Reason
      passedOver: Spared[]
    }
  | { kind: 'cut-short'; unit: number; slot: SlotKey }

export interface Opening {
  units: OpeningUnit[]
  steps: OpeningStep[]
  notes: OpeningNote[]
}

interface Playing extends OpeningUnit {
  hero: string | null
  protections: {
    type: Protection
    since: number
    until: number | null
    by: Cast
    everyone: boolean
  }[]
  hindrances: (Hindrance & { until: number | null })[]
  energy: number
  range: number
  banned: boolean
  // Until when it cannot act at all, and until when it cannot use a skill.
  stopped: number
  silenced: number
  // Until when a teammate keeps it in a box.
  boxed: number
  // Until when its answer to an Ultimate keeps it busy.
  answering: number
  // Until when a push from before the battle holds back its first turn.
  sliding: number
  // It shares its tile with others.
  passable?: true
  // The number of the enemy it has been fighting since its first turn.
  fights?: number
  // The push or pull it is in. The steps show it where that began until they tell
  // of it.
  slide?: Carried
}

interface Carried extends Slide {
  by: Cast
  told: boolean
  // The one it took over from, while the steps have still to tell of that.
  earlier?: Carried
}

interface Reach {
  hit: Playing[]
  reached: Reached
}

interface Cast {
  unit: Playing
  entry: OpeningCast
  picks: Playing[]
  passedOver: Spared[]
  // Whom its push or pull has taken hold of, until they have landed.
  slid?: Reach
  // Where the hero lands, or its pull gathers, when that was settled as the cast
  // began.
  landing?: number
  landed: boolean
  cancelled: boolean
}

// The Energy a unit starts with, upgrades included.
const startEnergy = (id: number): number => {
  const unit = unitData(id)
  const energy = unit && 'energy' in unit ? unit.energy : []
  return Math.min(
    FULL_ENERGY,
    energy.reduce((sum, amount) => sum + amount, 0),
  )
}

// Whether a skill is about somebody the hero picks.
const pointsAt = ({ needs = [], effects }: OpeningCast): boolean =>
  needs.includes('target') ||
  effects.some((effect) => effect.effect === 'pick' || ('on' in effect && effect.on !== 'self'))

const castOf = (
  unit: Playing,
  entry: OpeningCast,
  picked: Pick<Cast, 'picks' | 'passedOver'>,
): Cast => ({ unit, entry, ...picked, landed: false, cancelled: false })

// Every Ultimate stops the clock, a free one under another skill's slot too.
const isUltimate = ({ freeze }: OpeningCast): boolean => freeze !== undefined

const NOBODY: Pick<Cast, 'picks' | 'passedOver'> = { picks: [], passedOver: [] }

const protectSelf = (type: Protection, seconds: number | null): OpeningEffect => ({
  effect: 'protect',
  type,
  on: 'self',
  seconds,
})

type Falling = Extract<OpeningEffect, { on: Receiver }>

const effectOf = <W extends OpeningEffect['effect']>({ effects }: OpeningCast, word: W) =>
  effects.find((one): one is Extract<OpeningEffect, { effect: W }> => one.effect === word)
const moveOf = (entry: OpeningCast) => effectOf(entry, 'move')
const pushOf = (entry: OpeningCast) => effectOf(entry, 'push')
type Carrying = Extract<OpeningEffect, { effect: 'push' | 'pull' }>
type Sliding = Carrying & Required<Pick<Carrying, 'slides'>>
const isSliding = (effect: Carrying): effect is Sliding => effect.slides !== undefined

const shownTile = ({ tile, slide }: Pick<Playing, 'tile' | 'slide'>): number =>
  slide ? (slide.told ? slide.to : slide.from) : tile

// What an effect says of its own measures, for the rule that finds its tile.
const measuresOf = (effect: OpeningEffect) => ({
  within: effect.within,
  tiles: 'tiles' in effect ? effect.tiles : undefined,
  angle: 'angle' in effect ? effect.angle : undefined,
  round: 'round' in effect ? effect.round : undefined,
})

// Whether the unit's own protection comes at the very end of its first turn, when
// the next step of a slide can no longer be stopped.
const isProtectedLast = (entries: readonly (OpeningCast | OpeningWait)[] = []): boolean =>
  entries.some(
    (entry) =>
      'stage' in entry &&
      entry.effects.some((effect) => effect.effect === 'protect' && effect.last === true),
  )

// The skill a pick goes by.
const pickSlot = ({ slot, effects }: OpeningCast): SlotKey =>
  effects.find((effect) => effect.effect === 'pick')?.slot ?? slot

export function playOpening({
  map,
  units: placed,
  attacker,
  table,
}: {
  map: MapConfig
  units: readonly PlacedUnit[]
  attacker: Team
  table: OpeningTable
}): Opening {
  // The map with the walls that skills have raised.
  let ground = map
  let grid = new Grid(FULL_GRID, map)
  const units: Playing[] = openingOrder(placed, attacker).map((unit, i) => ({
    ...unit,
    number: i + 1,
    start: unit.tile,
    hero: heroOf(unit.id),
    protections: [],
    hindrances: [],
    energy: startEnergy(unit.id),
    range: unitRange(unit.id),
    banned: false,
    stopped: 0,
    silenced: 0,
    boxed: 0,
    answering: 0,
    sliding: 0,
  }))
  const order = [...units]
  const steps: OpeningStep[] = []
  const notes: OpeningNote[] = []
  const queue: { time: number; place: number; run: (time: number) => void }[] = []

  const boardAt = (time: number): OpeningUnit[] =>
    units.map(
      ({ id, team, tile, slide, mode, number, start, protections, hindrances, untouched }) => ({
        id,
        team,
        tile: shownTile({ tile, slide }),
        mode,
        number,
        start,
        protections: protections
          .filter(({ until }) => until === null || until > time)
          .map(({ type, until }) => ({ type, until })),
        hindrances: hindrances.filter(({ until }) => until === null || until > time),
        untouched,
      }),
    )
  const start = boardAt(0)

  // `not` leaves out what a cast gave.
  const protectionOf = (
    unit: Playing,
    types: readonly Protection[],
    time: number,
    not?: (by: Cast) => boolean,
  ): Protection | undefined =>
    unit.protections.find(
      ({ type, until, by }) =>
        types.includes(type) && (until === null || until > time) && !not?.(by),
    )?.type

  // What keeps a hero of `team` from picking a unit.
  const keptFrom = (
    team: Team,
    unit: Playing,
    types: readonly Protection[],
    time: number,
  ): Protection | undefined =>
    unit.protections.find(
      ({ type, until, everyone }) =>
        types.includes(type) &&
        (until === null || until > time) &&
        (everyone || unit.team !== team),
    )?.type

  // The units a pick or an effect can fall on.
  const around = (): Playing[] => units.filter((unit) => !unit.untouched)
  const inTheWay = (): Playing[] => units.filter((unit) => !unit.passable)
  const takenTiles = (): Set<number> => new Set(inTheWay().map((unit) => unit.tile))

  const enemyInReach = (unit: Playing): boolean => {
    const hex = grid.getHexById(unit.tile)
    return around().some(
      (other) =>
        other.team !== unit.team && grid.getHexById(other.tile).distance(hex) <= unit.range,
    )
  }

  // With nobody of its own side near. An enemy beside it doesn't count.
  const isAlone = (unit: Playing, near = 0): boolean => {
    const hex = grid.getHexById(unit.tile)
    return units.every(
      (other) =>
        other === unit ||
        other.team !== unit.team ||
        grid.getHexById(other.tile).distance(hex) > near,
    )
  }

  const ultimateReady = (unit: Playing): boolean => {
    const own = table
      .get(unit.hero ?? '')
      ?.find((entry): entry is OpeningCast => 'stage' in entry && entry.energy !== undefined)
    return !unit.banned && unit.energy >= (own?.energy ?? FULL_ENERGY)
  }

  // The first condition a skill fails, on the board as its cast starts.
  const reasonAgainst = ({ unit, entry, picks }: Cast, heldBack: boolean): Reason | undefined => {
    if (isUltimate(entry) && unit.banned) return 'banned'
    if (entry.energy !== undefined && unit.energy < entry.energy) return 'energy'
    const needs = entry.needs ?? []
    if (heldBack && (needs.includes('reach') || needs.includes('no-reach'))) return 'later'
    const failed = needs.find((need) => {
      switch (need) {
        case 'target':
          return picks.length === 0
        case 'reach':
          return !enemyInReach(unit)
        case 'no-reach':
          return enemyInReach(unit)
        case 'no-ultimate':
          return ultimateReady(unit)
        case 'alone':
          return !isAlone(unit, entry.within)
      }
    })
    // One the others close in goes for somebody as soon as one of them moves.
    const isClosedIn =
      entry.picks?.by === 'attack-target' &&
      unit.fights === undefined &&
      around().some((other) => other.team !== unit.team)
    return failed === 'target' && isClosedIn ? 'later' : failed
  }

  const ruleOfPick = (hero: string, slot: SlotKey): PickRule =>
    table
      .get(hero)
      ?.find(
        (entry): entry is OpeningCast =>
          'stage' in entry && !!entry.picks && pickSlot(entry) === slot,
      )?.picks ?? {}

  // Everyone but the unit itself, without the enemies nobody can pick.
  const pickable = (unit: Playing, time: number): Playing[] =>
    around().filter(
      (other) => other !== unit && keptFrom(unit.team, other, CANNOT_BE_PICKED, time) === undefined,
    )

  // The same as they stand, with whom an area counts among them.
  const seenBy = (unit: Playing, time: number) =>
    pickable(unit, time).map((other) => ({
      ...other,
      uncounted: keptFrom(unit.team, other, CANNOT_BE_COUNTED, time) !== undefined,
    }))

  // The enemy a unit goes for on the board as it stands, by its number.
  const foe = (unit: Playing, time: number): number | undefined =>
    pickChecked(
      targetable('enemy'),
      around(),
      (other, types) => keptFrom(unit.team, other, types, time) !== undefined,
      (from) => foughtBy(ground, unit, from, { blocking: inTheWay() }),
      (number) => units.filter((other) => other.number === number),
    ).answer

  // The units a hero picks at `time`, and those it passed over for them.
  const pick = (
    unit: Playing,
    entry: OpeningCast,
    time: number,
  ): { picks: Playing[]; passedOver: Spared[] } => {
    const rule = entry.picks ?? {}
    const all = around().filter((other) => !rule.noSummons || !summonOf(other.id))
    const keeps = (other: Playing, types: readonly Protection[]): boolean =>
      keptFrom(unit.team, other, types, time) !== undefined
    const board = { blocking: inTheWay(), keeps }
    const before = rule.another
      ? casts.flatMap((cast) => (cast.unit === unit && cast.entry !== entry ? cast.picks : []))
      : []
    const choose = (from: readonly Playing[]) => {
      const picks = picksOf(
        ground,
        unit,
        from.filter((other) => !before.includes(other)),
        rule,
        board,
      )
      return picks.length || !before.length ? picks : picksOf(ground, unit, from, rule, board)
    }
    const orSelf = (picks: Playing[]) => (picks.length || !rule.orSelf ? picks : [unit])
    const check = checkOf(unit.id, rule)
    if (!check) return { picks: orSelf(choose(all)), passedOver: [] }
    const own = check.side === 'ally'
    const checks = [...check.passesOver, ...(check.leavesForLast ?? [])]
    const { answer, passedOver } = pickChecked(
      check,
      all,
      (other, types) => (other.team === unit.team) === own && keeps(other, types),
      choose,
      (picks) => picks,
    )
    return {
      picks: orSelf(answer),
      passedOver: passedOver.flatMap((other) => {
        const type = keptFrom(unit.team, other, checks, time)
        return type ? [{ unit: other.number, type }] : []
      }),
    }
  }

  const receivers = ({ unit, picks }: Cast, effect: Falling): Playing[] => {
    switch (effect.on) {
      case 'self':
        return [unit]
      case 'target':
        return picks
      case 'first-target':
        return picks.slice(0, 1)
      case 'group':
        return groupOf(ground, effect, unit, around(), picks, ruleOfPick)
    }
  }

  // Splits those an effect falls on by what protects them from it. Against its
  // own team a unit is protected only from being moved.
  const reach = (
    cast: Cast,
    effect: Falling,
    against: readonly Protection[],
    time: number,
    not?: (by: Cast) => boolean,
  ): Reach => {
    const hit: Playing[] = []
    const spared: Spared[] = []
    for (const other of receivers(cast, effect)) {
      const open = other.team === cast.unit.team && against !== CANNOT_BE_MOVED
      const type = open ? undefined : protectionOf(other, against, time, not)
      if (type) spared.push({ unit: other.number, type })
      else hit.push(other)
    }
    return { hit, reached: { units: hit.map((other) => other.number), spared } }
  }

  // Gives a unit a protection. One against control effects ends a slide with the
  // step that is planned.
  const shield = (unit: Playing, protection: Playing['protections'][number]): void => {
    unit.protections.push(protection)
    const { type } = protection
    const { slide } = unit
    if (!CANNOT_BE_CONTROLLED.includes(type) || !slide) return
    cutSlide(slide)
    const { by, earlier } = slide
    const { slid } = by
    if (slide.path.length || !slid) return
    if (earlier) cutSlide(earlier)
    // Without one it is told as moved as far as it had come.
    else if (unit.tile !== slide.from) {
      slide.to = unit.tile
      return
    }
    unit.slide = earlier
    slid.hit = slid.hit.filter((other) => other !== unit)
    slid.reached.spared.push({ unit: unit.number, type })
  }

  // Shields a unit from a hit of the first turns that comes before the turn its
  // protection is due on, where the hit itself brings that on.
  const shieldFromFirstHit = (unit: Playing): void => {
    if (protectionOf(unit, CANNOT_BE_HURT, 0)) return
    for (const owner of order.filter((other) => other.team === unit.team)) {
      const entry = entriesOf(owner)?.find(
        (one): one is OpeningCast => 'stage' in one && one.onHit === true,
      )
      if (!entry) continue
      const cast = castOf(owner, entry, pick(owner, entry, 0))
      for (const effect of entry.effects) {
        if (effect.effect !== 'protect') continue
        if (!receivers(cast, effect).includes(unit)) continue
        shield(unit, {
          type: effect.type,
          since: 0,
          until: effect.seconds,
          by: cast,
          everyone: effect.from === 'everyone',
        })
      }
    }
  }

  const casts: Cast[] = []
  // Those that shut a teammate in a box.
  const boxes = new Set<Cast>()

  // Whom a hero strikes from where it landed, once its target can't be picked
  // any more: the nearest it can pick, the first to act of equally near ones.
  const nearestTo = (unit: Playing, time: number): Playing[] => {
    const from = grid.getHexById(unit.tile)
    const away = (other: Playing): number => grid.getHexById(other.tile).distance(from)
    return pickable(unit, time)
      .filter((other) => other.team !== unit.team)
      .sort((a, b) => away(a) - away(b) || a.number - b.number)
      .slice(0, 1)
  }

  // Where a push or a pull takes a unit.
  const tileFor = (
    { unit, landing }: Cast,
    effect: Carrying,
    target: Playing,
    others: readonly Playing[],
    board: Grid = grid,
  ): number | undefined =>
    (effect.effect === 'pull' ? landing : undefined) ??
    landingTile(effect.to, {
      ...measuresOf(effect),
      grid: board,
      unit,
      target,
      taken: takenTiles(),
      others,
    })

  // Lands the effects of one moment of a cast as one step.
  const land = (cast: Cast, effects: readonly OpeningEffect[], when: OpeningStep['when']): void => {
    const { unit, entry } = cast
    const time = typeof when === 'number' ? when : 0
    const picking = effects.find((effect) => effect.effect === 'pick')
    const namesTarget =
      picking !== undefined ||
      (!entry.effects.some((effect) => effect.effect === 'pick') &&
        effects.some((effect) => 'on' in effect && effect.on === 'target' && !effect.at))
    // A pick made later goes by the board of its own moment.
    if (picking?.at !== undefined) Object.assign(cast, pick(unit, entry, time))
    const others = seenBy(unit, time)
    const ends = (seconds: number | null, from = time): number | null =>
      seconds === null ? null : from + seconds
    const events: OpeningEvent[] = []
    const moves: OpeningStep['moves'] = []
    // Whatever moves a unit ends the slide it was in, also a move onto its own tile.
    const moveTo = (moved: Playing, to: number | undefined): void => {
      if (to === undefined) return
      const from = shownTile(moved)
      moved.slide = undefined
      moved.tile = to
      if (from !== to) moves.push({ unit: moved.number, from, to })
    }

    for (const effect of effects) {
      const before = events.length
      switch (effect.effect) {
        case 'pick':
          if (cast.picks.length) {
            events.push({ kind: 'pick', units: cast.picks.map((p) => p.number) })
          }
          break
        case 'move': {
          const target = cast.picks[0]
          moveTo(unit, cast.landing ?? ownLanding(cast, time))
          if (moves.some((move) => move.unit === unit.number)) {
            // A target that has moved on by then is not where the hero lands.
            const beside =
              target !== undefined &&
              entry.effects.some((other) => other.effect === 'pick') &&
              grid.getHexById(target.tile).distance(grid.getHexById(unit.tile)) <= 2
            events.push({ kind: 'move', beside: beside ? target.number : null })
          }
          if (
            effect.strikesNext &&
            target &&
            protectionOf(target, CANNOT_BE_PICKED, time) !== undefined
          ) {
            cast.picks = nearestTo(unit, time)
          }
          break
        }
        case 'pull':
        case 'push': {
          if (isSliding(effect) && !cast.slid) {
            cast.slid = reach(cast, effect, CANNOT_BE_MOVED, time)
            aim(cast, effect, others)
            // Before the battle the slides start together, once everyone's is known.
            if (when !== 'before') slideByTurns(cast, effect, time)
            break
          }
          const { hit, reached } = cast.slid ?? reach(cast, effect, CANNOT_BE_MOVED, time)
          for (const target of hit) {
            if (cast.slid) {
              const { slide } = target
              if (slide?.earlier?.by === cast) slide.earlier = undefined
              if (slide?.by !== cast) continue
              if (slide.from !== slide.to) {
                moves.push({ unit: target.number, from: slide.from, to: slide.to })
              }
              slide.told = true
              continue
            }
            const to = tileFor(cast, effect, target, others)
            moveTo(target, to)
          }
          // One that had nowhere to go was not moved.
          const went = reached.units.filter((number) => moves.some((move) => move.unit === number))
          events.push({ kind: effect.effect, units: went, spared: reached.spared })
          break
        }
        case 'swap': {
          // Each goes to where the other stood, or beside one that can't be moved.
          const pair = receivers(cast, effect)
          // The cast that swaps them hides them for it.
          const firm = (other: Playing) =>
            protectionOf(other, CANNOT_BE_MOVED, time, (by) => by === cast)
          const free = pair.filter((other) => !firm(other))
          const places = pair.map((other) => ({ ...other }))
          for (const other of free) {
            const partner = pair.find((one) => one !== other)
            if (!partner) continue
            const place = places[pair.indexOf(partner)]!
            const taken = takenTiles()
            moveTo(
              other,
              firm(partner)
                ? besideTarget({
                    grid,
                    unit: other,
                    target: place,
                    taken,
                    others,
                    round: effect.round,
                  })
                : place.tile,
            )
          }
          events.push({
            kind: 'swap',
            units: free.map((other) => other.number),
            spared: pair.flatMap((other) => {
              const type = firm(other)
              return type ? [{ unit: other.number, type }] : []
            }),
          })
          break
        }
        case 'hit':
          if (typeof when !== 'number') {
            receivers(cast, effect).forEach(shieldFromFirstHit)
          }
          events.push({ kind: 'hit', ...reach(cast, effect, CANNOT_BE_HURT, time).reached })
          break
        case 'protect': {
          const { type, seconds } = effect
          // An enemy that can't be moved isn't hidden for a swap either.
          const protectedUnits = receivers(cast, effect).filter(
            (other) =>
              other.team === unit.team || protectionOf(other, CANNOT_BE_MOVED, time) === undefined,
          )
          for (const other of protectedUnits) {
            shield(other, {
              type,
              since: time,
              until: ends(seconds),
              by: cast,
              everyone: effect.from === 'everyone',
            })
          }
          events.push({
            kind: 'protect',
            units: protectedUnits.map((other) => other.number),
            type,
            seconds,
          })
          break
        }
        case 'hold':
        case 'stop':
        case 'silence': {
          // A box doesn't keep these off: they count from when the unit is out.
          const { hit, reached } = reach(
            cast,
            effect,
            CANNOT_BE_CONTROLLED,
            time,
            (by) => boxes.has(by) || (effect.effect === 'silence' && isHeldBack(by)),
          )
          const hindrance = (box: boolean): Hindrance =>
            effect.effect === 'stop'
              ? { kind: 'stop', type: effect.type ?? 'stun', box }
              : { kind: effect.effect }
          for (const other of hit) {
            const from = Math.max(time, other.boxed)
            other.hindrances.push({
              ...hindrance(other.team === unit.team),
              until: ends(effect.seconds, from),
            })
            if (effect.effect === 'silence') {
              other.silenced = Math.max(other.silenced, from + effect.seconds)
              if (other.team !== unit.team) holdBack(other)
            }
            if (effect.effect === 'stop') {
              other.stopped = Math.max(other.stopped, from + effect.seconds)
              // An enemy's stop breaks off what the unit is in the middle of.
              if (other.team !== unit.team) cutShort(other)
              else {
                other.boxed = other.stopped
                boxes.add(cast)
              }
            }
          }
          events.push(
            effect.effect === 'stop'
              ? { kind: 'stop', seconds: effect.seconds, type: effect.type ?? 'stun', ...reached }
              : { kind: effect.effect, seconds: effect.seconds, ...reached },
          )
          break
        }
        case 'ban': {
          // A ban is no control effect, so nothing protects a unit from it.
          const { hit, reached } = reach(cast, effect, [], time)
          for (const other of hit) {
            other.banned = true
            other.hindrances.push({ kind: 'ban', until: ends(effect.seconds) })
          }
          events.push({ kind: 'ban', units: reached.units, seconds: effect.seconds })
          break
        }
        case 'range': {
          const { amount, seconds } = effect
          const { hit, reached } = reach(cast, effect, [], time)
          for (const other of hit) other.range = Math.max(1, other.range + amount)
          events.push({ kind: 'range', units: reached.units, amount, seconds })
          break
        }
        case 'energy': {
          const { hit, reached } = reach(cast, effect, [], time)
          for (const other of hit) {
            other.energy = Math.min(FULL_ENERGY, other.energy + effect.amount)
          }
          events.push({ kind: 'energy', units: reached.units, amount: effect.amount })
          break
        }
        case 'summon': {
          const joined = arrive(cast, effect, time)
          if (joined) events.push({ kind: 'summon', units: [joined.number] })
          break
        }
        case 'area': {
          const walls = wallsOf(effect.rocks === true, unit.team)
          if (walls.length) {
            ground = { ...ground, grid: [...ground.grid, ...walls] }
            grid = new Grid(FULL_GRID, ground)
          }
          events.push({ kind: 'area', seconds: effect.seconds })
          break
        }
        case 'seal':
          events.push({ kind: 'seal', seconds: effect.seconds })
          break
      }
      const { slot, level } = effect
      if (slot || level)
        for (const event of events.slice(before)) Object.assign(event, { slot, level })
    }

    const shown = joinAlike(events).filter(
      (event) =>
        !('units' in event) || event.units.length || ('spared' in event && event.spared.length),
    )
    if (!shown.length) return
    steps.push({
      when,
      unit: unit.number,
      slot: effects.find((effect) => effect.slot === undefined) ? entry.slot : effects[0]!.slot!,
      events: shown,
      passedOver: namesTarget ? cast.passedOver : [],
      moves,
      board: boardAt(time),
    })
  }

  // What an Ultimate has set going with the hit its freeze ends on carries on
  // without its hero. A skill that follows an Ultimate does not.
  const carriesOn = ({ entry }: Cast, { slot }: OpeningEffect): boolean =>
    isUltimate(entry) && slot === undefined

  const cutShort = (unit: Playing): void => {
    for (const cast of casts) {
      if (cast.unit !== unit || cast.cancelled || !pending(cast)) continue
      cast.cancelled = true
      notes.push({ kind: 'cut-short', unit: unit.number, slot: cast.entry.slot })
    }
  }

  // A first turn's skill that has done nothing yet, which a silence holds back
  // whole, with the protection it gives for its own length. An Ultimate goes
  // ahead, and so does what lasts all battle.
  const isHeldBack = (cast: Cast): boolean =>
    cast.entry.stage === 'turn' &&
    !isUltimate(cast.entry) &&
    !cast.cancelled &&
    !cast.landed &&
    pending(cast) &&
    !cast.entry.effects.some(
      ({ effect, ...rest }) => effect === 'protect' && 'seconds' in rest && rest.seconds === null,
    )
  const holdBack = (unit: Playing): void => {
    for (const cast of casts.filter((one) => one.unit === unit && isHeldBack(one))) {
      cast.cancelled = true
      unit.protections = unit.protections.filter(({ by }) => by !== cast)
      const again = { ...cast, landing: undefined, cancelled: false }
      casts.push(again)
      later(again, unit.silenced)
    }
  }

  // Where a hero's own move takes it, on the board as it stands.
  const ownLanding = ({ unit, entry, picks: [target] }: Cast, time: number): number | undefined => {
    const firm = target && protectionOf(target, CANNOT_BE_CONTROLLED, time) !== undefined
    const others = seenBy(unit, time)
    const move = moveOf(entry)
    if (!move) return undefined
    return landingTile(move.to, {
      ...measuresOf(move),
      grid,
      unit,
      target,
      firm,
      taken: takenTiles(),
      others,
    })
  }

  // A unit a skill brings, unless it already stands on the board.
  const arrive = (
    { unit: owner, picks }: Cast,
    {
      unit,
      to,
      places,
      else: other,
      within,
      untouched,
      passable,
    }: Extract<OpeningEffect, { effect: 'summon' }>,
    time: number,
  ): Playing | undefined => {
    const nth = Math.floor(unit / COMPANION_ID_OFFSET)
    const id = nth * COMPANION_ID_OFFSET + owner.id
    if (units.some((other) => other.id === id && other.team === owner.team)) return undefined
    const landing = {
      grid: peopledGrid(ground, [...units, owner]),
      // Its skill may have started before its first turn and kept it from a target.
      unit: { ...owner, fights: foe(owner, time) },
      target: picks[0],
      taken: takenTiles(),
      others: seenBy(owner, time),
      within,
      places,
      else: other,
    }
    const tile = arrivalTile(to, landing)
    if (tile === undefined) return undefined
    if (to === 'densest' && isBestTileTied(landing))
      notes.push({ kind: 'tied', unit: owner.number })
    const joined: Playing = {
      id,
      team: owner.team,
      tile,
      number: units.length + 1,
      start: tile,
      hero: null,
      protections: [],
      hindrances: [],
      energy: 0,
      range: unitRange(id),
      banned: false,
      stopped: 0,
      silenced: 0,
      boxed: 0,
      answering: 0,
      sliding: 0,
      untouched,
      passable,
    }
    units.push(joined)
    return joined
  }

  // The moments of a cast after it starts, each with its effects. Those up to
  // the end of its freeze come while everyone else stands still.
  const momentsOf = ({ freeze = 0, effects }: OpeningCast) => {
    const times = [...new Set(effects.flatMap((effect) => effect.at ?? []))].sort((a, b) => a - b)
    const moments = times.map((at) => ({ at, effects: effects.filter((one) => one.at === at) }))
    return {
      frozen: moments.filter(({ at }) => at <= freeze),
      after: moments
        .filter(({ at }) => at > freeze)
        .map((moment) => ({ ...moment, at: moment.at - freeze })),
    }
  }

  const waiting = new Map<Cast, number>()
  const pending = (cast: Cast): boolean => (waiting.get(cast) ?? 0) > 0

  const later = (cast: Cast, from: number): void => {
    const moments = momentsOf(cast.entry).after.map((moment) => ({
      ...moment,
      firm: moment.effects.every((effect) => carriesOn(cast, effect)),
    }))
    waiting.set(cast, moments.filter(({ firm }) => !firm).length)
    for (const { at, effects, firm } of moments) {
      queue.push({
        time: from + at,
        place: cast.unit.number,
        run: (time) => {
          if (!firm) waiting.set(cast, waiting.get(cast)! - 1)
          const left = cast.cancelled
            ? effects.filter((effect) => carriesOn(cast, effect))
            : effects
          if (!left.length) return
          cast.landed = true
          land(cast, left, time)
        },
      })
    }
  }

  // An opponent who waits for an Ultimate to stop it. Each stops one, and waits
  // for nothing after it.
  const answered = new Set<Playing>()
  const answerOf = (unit: Playing): OpeningAnswer | undefined =>
    entriesOf(unit)?.find(
      (entry): entry is OpeningAnswer => 'waits' in entry && entry.waits === 'enemy-ultimate',
    )
  const answerTo = (unit: Playing, time: number): Playing | undefined =>
    order.find(
      (other) =>
        other.team !== unit.team &&
        !answered.has(other) &&
        other.boxed <= time &&
        answerOf(other) !== undefined,
    )
  // The answer breaks off the hero's own first turn, and the protection that
  // gave. The hero goes on with what is left of it afterwards.
  const answer = (unit: Playing, when: OpeningStep['when']): void => {
    const time = typeof when === 'number' ? when : 0
    const { slot, type, seconds, resumes, skips } = answerOf(unit)!
    answered.add(unit)
    const turns = casts.filter((cast) => cast.unit === unit && cast.entry.stage === 'turn')
    const broken = turns.flatMap((cast) => {
      const rest = unit.protections
        .filter(({ by, until }) => by === cast && (until === null || until > time))
        .map(({ type, since, until }) =>
          protectSelf(type, until === null ? null : Math.min(until - time, until - since - skips)),
        )
      return rest.length ? [{ cast, rest }] : []
    })
    for (const cast of turns) cast.cancelled = true
    unit.protections = unit.protections.filter(({ by }) => !turns.includes(by))

    const busy = broken.length ? resumes : seconds
    unit.answering = time + busy
    const effects = [protectSelf(type, busy)]
    land(castOf(unit, { stage: 'turn', slot, effects }, NOBODY), effects, when)
    for (const { cast, rest } of broken) {
      queue.push({
        time: unit.answering,
        place: unit.number,
        run: (now) => land(cast, rest, now),
      })
    }
  }

  // Sends those a push or a pull took hold of on their slide. `boardFor` is the
  // board as it finds it at a tile.
  const aim = (
    cast: Cast,
    effect: Sliding,
    others: readonly Playing[] = [],
    boardFor: (tile: number) => Grid = () => grid,
  ): void => {
    for (const target of cast.slid?.hit ?? []) {
      const board = boardFor(target.tile)
      const to = tileFor(cast, effect, target, others, board)
      if (to === undefined) continue
      const { slide: before } = target
      // One that is there already is still stopped in the slide it is in.
      if (to === target.tile && !before) continue
      // A step off the board leaves it on the tile it had come to.
      let at = target.tile
      const path = slidePath(
        board.getHexById(target.tile),
        board.getHexById(to),
        effect.slides.steps,
        effect.effect === 'pull' && cast.landing !== undefined,
      ).map((hex) => (at = board.getTileOrUndefined(hex)?.hex.getId() ?? at))
      const from = shownTile(target)
      const earlier = before?.told === false && before.by !== cast ? before : undefined
      const slide = { from, to, path, walked: 0, planned: false }
      target.slide = { ...slide, by: cast, told: false, earlier }
    }
  }

  // Those who have had this moment's turn plan their first step at once, except
  // after an Ultimate: they stood still for that one.
  const isStepBehind = ({ unit, entry }: Cast, target: Playing): boolean =>
    isUltimate(entry) && target.number < unit.number

  // Has those `cast` took hold of slide by turns of their own, from `time` on, and
  // tells of it once they are there. A push from before the battle starts a turn
  // ahead of the first turns.
  const slideByTurns = (cast: Cast, effect: Sliding, time: number): void => {
    const { unit, slid } = cast
    const { seconds, steps } = effect.slides
    const turn = seconds / steps
    for (const target of slid?.hit ?? []) {
      const { slide } = target
      if (slide?.by !== cast) continue
      const step = (at: number, place: number, run: (unit: Playing) => void) =>
        queue.push({
          time: at,
          place: target.number + place,
          run: () => {
            if (target.slide === slide) run(target)
          },
        })
      if (time < 0 || target.number <= unit.number) {
        if (!isStepBehind(cast, target)) planStep(target)
      } else step(time, 0.5, planStep)
      for (let i = 1; i <= steps + 1; i++) {
        const at = time + i * turn
        // Each walks and plans on its own first turn.
        if (at <= 0) continue
        step(at, -0.5, walkStep)
        step(at, 0.5, planStep)
      }
    }
    // Told before anybody acts at that moment, or once nothing can stop those who
    // are a step behind.
    const behind = (slid?.hit ?? []).filter((target) => isStepBehind(cast, target))
    queue.push({
      time: time + seconds,
      place: Math.max(0, ...behind.map((target) => target.number + 0.6)),
      run: (now) => land(cast, [effect], now),
    })
  }

  // The clock an Ultimate stops doesn't stop the step of a slide that is planned.
  // The hero whose Ultimate it is goes on to the last.
  const slideOn = (caster: Playing): void => {
    for (const unit of units) walkStep(unit)
    while (caster.slide && caster.slide.walked < caster.slide.path.length) {
      planStep(caster)
      walkStep(caster)
    }
  }

  // An Ultimate stops the clock as it begins. A pull that comes with it goes to the
  // tile picked at that moment, and catches whoever is near that tile when it lands.
  const stopClock = (cast: Cast, time: number): void => {
    const { unit, entry } = cast
    const others = pickable(unit, time)
    const pull = effectOf(entry, 'pull')
    const landing = {
      ...(pull && measuresOf(pull)),
      grid: peopledGrid(ground, [...units, unit]),
      unit,
      taken: takenTiles(),
      others: seenBy(unit, time),
    }
    const to = pull && landingTile(pull.to, landing)
    if (pull?.to === 'densest' && isBestTileTied({ ...landing, taken: new Set() }))
      notes.push({ kind: 'tied', unit: unit.number })
    slideOn(unit)
    if (!pull || to === undefined) return
    const hex = grid.getHexById(to)
    cast.landing = to
    cast.picks = others.filter(
      (other) =>
        other.team !== unit.team &&
        grid.getHexById(other.tile).distance(hex) <= (pull.within ?? -1),
    )
  }

  // Starts a cast. Its conditions are read once, here.
  const begin = (
    unit: Playing,
    entry: OpeningCast,
    when: OpeningStep['when'],
  ): Cast | undefined => {
    if (entry.mode !== undefined && entry.mode !== unit.mode) return undefined
    const time = typeof when === 'number' ? when : 0
    const picked = pointsAt(entry) ? pick(unit, entry, time) : NOBODY
    const cast = castOf(unit, entry, picked)
    const reason = reasonAgainst(cast, typeof when === 'number')
    if (reason) {
      // Two casts held up by the same thing are told once.
      const told = notes.some(
        (note) => note.kind === 'left-out' && note.unit === unit.number && note.reason === reason,
      )
      if (!told) {
        const passedOver = reason === 'target' ? cast.passedOver : []
        notes.push({ kind: 'left-out', unit: unit.number, slot: entry.slot, reason, passedOver })
      }
      return undefined
    }
    const by = isUltimate(entry) && answerTo(unit, time)
    if (by) {
      notes.push({ kind: 'cut-short', unit: unit.number, slot: entry.slot })
      answer(by, when)
      slideOn(unit)
      return undefined
    }
    if (moveOf(entry)?.settled) cast.landing = ownLanding(cast, time)
    casts.push(cast)
    const atOnce = entry.effects.filter((effect) => effect.at === undefined)
    if (atOnce.length) land(cast, atOnce, when)
    if (isUltimate(entry)) stopClock(cast, time)
    for (const { effects } of momentsOf(entry).frozen) land(cast, effects, when)
    return cast
  }

  const entriesOf = (unit: Playing) => (unit.hero ? table.get(unit.hero) : undefined)

  // What starts before the battle still counts its later effects from the
  // moment its hero can act, so they wait until everyone's start is known.
  const early: Cast[] = []
  for (const stage of STAGES.filter((name) => name !== 'turn')) {
    for (const unit of order) {
      for (const entry of entriesOf(unit) ?? []) {
        if (!('stage' in entry) || entry.stage !== stage) continue
        // Whoever is in a box pushes nobody before it is out. Where the hero is on
        // both sides, one that is free starts both pushes.
        const waits =
          unit.stopped > 0 && order.every((other) => other.hero !== unit.hero || other.stopped > 0)
        if (waits && pushOf(entry)) {
          queue.push({
            time: unit.stopped,
            place: unit.number,
            run: (time) => {
              const cast = begin(unit, entry, time)
              if (cast) later(cast, time)
            },
          })
          continue
        }
        const cast = begin(unit, entry, 'before')
        if (cast) early.push(cast)
      }
    }
  }
  // Where both sides drop rocks, the ally side's fall first. Each throws a unit off
  // as it falls, so those that fall later turn nobody aside.
  const firstRocks = early
    .filter(({ unit, slid }) => slid && unit.team === Team.ALLY)
    .flatMap(({ unit, entry }) => wallsOf(effectOf(entry, 'area')?.rocks === true, unit.team))
  const firstBoard = new Grid(FULL_GRID, { ...map, grid: [...map.grid, ...firstRocks] })
  const isFirst = (tile: number) => firstRocks.some(({ hex }) => hex.includes(tile))
  for (const cast of early) {
    later(cast, cast.unit.stopped)
    const push = pushOf(cast.entry)
    if (!push || !isSliding(push) || !cast.slid) continue
    const { seconds, steps } = push.slides
    aim(cast, push, [], (tile) => (isFirst(tile) ? firstBoard : grid))
    for (const target of cast.slid.hit) {
      const { slide } = target
      if (slide?.by === cast && slide.path[0] !== slide.from) target.sliding = seconds
    }
    slideByTurns(cast, push, -seconds / steps)
  }

  const freeFrom = (unit: Playing): number => Math.max(unit.stopped, unit.silenced, unit.answering)

  const takeTurn = (unit: Playing, time: number, entries = entriesOf(unit) ?? []): void => {
    const from = freeFrom(unit)
    if (from > time) {
      queue.push({ time: from, place: unit.number, run: (now) => takeTurn(unit, now, entries) })
      return
    }
    unit.fights ??= foe(unit, time)
    // Only on its first turn can a unit use a skill with no enemy in reach, and
    // it loses that by being on another tile by then.
    const held = entries.filter(
      (entry) =>
        unit.sliding > time &&
        'stage' in entry &&
        entry.stage === 'turn' &&
        (entry.mode === undefined || entry.mode === unit.mode) &&
        !entry.byItself,
    )
    for (const entry of entries) {
      if (held.includes(entry)) continue
      if ('waits' in entry) {
        notes.push({ kind: 'waits', unit: unit.number, slot: entry.slot, for: entry.waits })
      } else if (entry.stage === 'turn') {
        const cast = begin(unit, entry, time === 0 ? 'turn' : time)
        if (cast) later(cast, time)
      }
    }
    if (!held.length) return
    notes.push({ kind: 'pushed', unit: unit.number })
    queue.push({
      time: unit.sliding,
      place: unit.number,
      run: (now) => takeTurn(unit, now, held),
    })
  }
  for (const unit of order) {
    // The first turns come one by one: those before a pushed unit's own find it
    // on its old tile, those after on its new one.
    walkStep(unit)
    if (isProtectedLast(entriesOf(unit))) planStep(unit)
    takeTurn(unit, 0)
    planStep(unit)
  }

  while (queue.length) {
    // The sort is stable: what was put in first goes first at equal places.
    queue.sort((a, b) => a.time - b.time || a.place - b.place)
    const { time, run } = queue.shift()!
    run(time)
  }

  const noted = notes.flatMap((note) => ('unit' in note ? note.unit : []))
  const spokenFor = new Set([...steps.map((step) => step.unit), ...noted])
  const silent = order.filter((unit) => unit.hero && !spokenFor.has(unit.number))
  const numbersOf = (list: readonly Playing[]): number[] => list.map((unit) => unit.number)
  // A pick alone reaches nobody yet.
  const reached = new Set([
    ...steps.flatMap(({ unit, events }) =>
      events.some(({ kind }) => kind !== 'pick') ? unit : [],
    ),
    ...noted,
  ])
  const hasMissed = (unit: Playing) =>
    !reached.has(unit.number) &&
    casts.some((cast) => cast.unit === unit && cast.entry.effects.some((effect) => 'on' in effect))
  const missed = numbersOf(order.filter((unit) => unit.hero && hasMissed(unit)))
  const nothing = numbersOf(silent.filter((unit) => entriesOf(unit) && !hasMissed(unit)))
  if (missed.length) notes.unshift({ kind: 'missed', units: missed })
  const unread = numbersOf(silent.filter((unit) => !entriesOf(unit)))
  if (nothing.length) notes.unshift({ kind: 'nothing', units: nothing })
  if (unread.length) notes.push({ kind: 'unread', units: unread })

  const stopped = new Set(numbersOf([...answered]))
  return {
    units: start,
    steps,
    notes: notes.filter((note) => note.kind !== 'waits' || !stopped.has(note.unit)),
  }
}

// Joins events that differ only in whom they reach, such as one protection
// given to two units.
function joinAlike(events: readonly OpeningEvent[]): OpeningEvent[] {
  const joined: OpeningEvent[] = []
  for (const event of events) {
    const same = joined.find((other) => alike(other, event))
    if (same && 'units' in same && 'units' in event) {
      same.units.push(...event.units)
      if ('spared' in same && 'spared' in event) same.spared.push(...event.spared)
    } else joined.push(event)
  }
  return joined
}

const alike = (a: OpeningEvent, b: OpeningEvent): boolean => {
  const bare = (event: OpeningEvent) => JSON.stringify({ ...event, units: 0, spared: 0 })
  return 'units' in a && 'units' in b && bare(a) === bare(b)
}
