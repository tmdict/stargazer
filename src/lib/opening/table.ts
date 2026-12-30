/* The opening table: what each hero does when a battle starts, by hero name.
 *
 * The pack and the site are updated apart, so an entry may hold a word this
 * version does not know, or lack a measure one of its words needs. Its hero then
 * counts as not worked out, as one the table leaves out does, and nothing of that
 * hero is played. */

import { SKILL_MODES } from '@/lib/skills/skillModes'
import { PROTECTIONS, type Protection } from '@/lib/skills/utils/check'
import { SLOT_ORDER, type SlotKey } from '@/lib/types/skill'
import {
  fits,
  isNumber,
  isRecord,
  isText,
  isTrue,
  listOf,
  oneOf,
  type Check,
  type Checks,
} from './checks'
import { summonOf } from './summons'

export const STAGES = ['setup', 'start', 'prepare', 'turn'] as const
const NEEDS = ['target', 'reach', 'no-reach', 'no-ultimate', 'alone'] as const
const RECEIVERS = ['self', 'target', 'first-target', 'group'] as const
const STOPS = ['stun', 'knockdown', 'bewitch'] as const

// The rules a pick, a group and a landing can go by.
export const PICK_WORDS = [
  'order',
  'attack-target',
  'nearest',
  'lane',
  'places',
  'densest',
  'marked',
  'far-side',
  'thirds',
  'partner',
] as const
export const GROUP_WORDS = [
  'around',
  'around-picks',
  'everyone',
  'enemies',
  'allies',
  'lane',
  'marked-enemies',
  'marked-once',
  'other-picks',
  'outsiders',
] as const
export const LANDING_WORDS = [
  'beside-target',
  'thrown-back',
  'densest',
  'lane-end',
  'lane-ground',
  'mirror',
  'ahead',
  'away',
  'own-side',
  'beside-puller',
  'onto-target',
  'past-target',
] as const
export const ARRIVAL_WORDS = [
  'target-tile',
  'front',
  'front-or-flank',
  'short-of-target',
  'own-tile',
  'nearest-ahead',
  'nearest-behind',
  'places',
  'densest',
] as const
export type PickWord = (typeof PICK_WORDS)[number]
export type GroupWord = (typeof GROUP_WORDS)[number]
export type LandingWord = (typeof LANDING_WORDS)[number]
export type ArrivalWord = (typeof ARRIVAL_WORDS)[number]

type Stage = (typeof STAGES)[number]
export type Need = (typeof NEEDS)[number]
export type Receiver = (typeof RECEIVERS)[number]
export type Stop = (typeof STOPS)[number]

// What moves units along the board.
interface Carries {
  to: LandingWord
  on: Receiver
  tiles?: number
  angle?: number
  // How long the units slide, in seconds, and in how many steps. Without it they are
  // there at once.
  slides?: { seconds: number; steps: number }
}

// `within` is how near, in tiles, whoever the effect looks for or reaches is, and
// `tiles` how far it moves somebody. `places` count clockwise from straight ahead,
// and `round` names the board's own directions round a target, the same for both
// teams.
export type OpeningEffect = {
  at?: number
  slot?: SlotKey
  // The level of its skill it comes with, when not the first.
  level?: number
  within?: number
  // Whom `on: group` means, else the units on the tiles the skill marks.
  who?: GroupWord
  ranged?: true
  sparesPicks?: true
  pickOf?: SlotKey
} & (
  | { effect: 'pick' }
  | {
      effect: 'move'
      to: LandingWord
      round?: readonly number[]
      tiles?: number
      // Its tile is settled as the skill starts.
      settled?: true
      // Strikes another once its target can't be picked any more.
      strikesNext?: true
    }
  | ({ effect: 'push' } & Carries)
  | ({ effect: 'pull' } & Carries)
  | { effect: 'swap'; on: Receiver; round: readonly number[] }
  | { effect: 'hit'; on: Receiver }
  | {
      effect: 'protect'
      on: Receiver
      type: Protection
      seconds: number | null
      from?: 'everyone'
      // Comes at the very end of the first turn.
      last?: true
    }
  | { effect: 'hold' | 'ban'; on: Receiver; seconds: number | null }
  | { effect: 'silence'; on: Receiver; seconds: number }
  | { effect: 'stop'; on: Receiver; seconds: number; type?: Stop }
  | { effect: 'range'; on: Receiver; amount: number; seconds: number | null }
  | { effect: 'energy'; on: Receiver; amount: number }
  | {
      effect: 'summon'
      unit: number
      to: ArrivalWord
      places?: readonly (number | null)[]
      else?: ArrivalWord | 'taken' | number
      // Nobody can pick, hurt or move it.
      untouched?: true
      // It shares its tile with others.
      passable?: true
    }
  | { effect: 'area'; seconds: number | null; rocks?: true }
  | { effect: 'seal'; seconds: number | null }
)

// How a skill picks, as far as its skill file does not say it.
export interface PickRule {
  // The rule it goes by, else what the skill file names.
  by?: PickWord
  places?: readonly (readonly number[])[]
  // Picks somebody the hero has not picked yet, where there is one.
  another?: true
  // Picks the nearest enemy where the hero cannot get to any.
  orNearest?: true
  partner?: string
  // Picks by where units stood before the battle.
  start?: true
  // Never picks a unit that a skill summoned.
  noSummons?: true
  // Picks the hero itself where there is nobody else.
  orSelf?: true
  // The one side to keep, for a skill file that names somebody on both.
  side?: 'ally' | 'enemy'
  // Picks from the back instead of the front.
  rearmost?: true
  // Whom it passes over, when not those who cannot be picked.
  passesOver?: 'nobody' | 'unmovable'
  // How near, in tiles, whom it picks has to be, and how far its shot flies.
  within?: number
  tiles?: number
}

export interface OpeningCast {
  stage: Stage
  slot: SlotKey
  picks?: PickRule
  // Starts by itself on the first turns: it waits for no turn of the hero's.
  byItself?: true
  // Comes with a hit of the first turns that lands before it.
  onHit?: true
  needs?: readonly Need[]
  // How near, in tiles, a teammate keeps a hero from being alone.
  within?: number
  energy?: number
  mode?: string
  // How long the clock stands still for the cast, in seconds. Only an Ultimate
  // has it, whichever skill's slot the entry stands under.
  freeze?: number
  effects: readonly OpeningEffect[]
}

// A hero who stops an opponent's Ultimate as it starts.
export interface OpeningAnswer {
  waits: 'enemy-ultimate'
  slot: SlotKey
  // What the hero is while it answers.
  type: Protection
  // How long the answer keeps it from its first turn, and from going on with
  // one the answer broke off.
  seconds: number
  resumes: number
  // How much of the start of that turn's skill it leaves out as it goes on.
  skips: number
}

export type OpeningWait = OpeningAnswer | { waits: 'ally-buffs'; slot: SlotKey }

type OpeningEntry = OpeningCast | OpeningWait

export type OpeningTable = ReadonlyMap<string, readonly OpeningEntry[]>

const isLength: Check = (value) => value === null || isNumber(value)
// Steps round a tile, clockwise, or counted the other way below zero.
const isStep: Check = (value) => Number.isInteger(value)
// A direction left out would drop the tile there without a word of it.
const isRound: Check = (value) =>
  Array.isArray(value) && value.length === 6 && [0, 1, 2, 3, 4, 5].every((d) => value.includes(d))

const isSlot = oneOf(SLOT_ORDER)
const isMode = oneOf(
  Object.values(SKILL_MODES).flatMap(({ modes }) => modes.map(({ name }) => name)),
)
const on = oneOf(RECEIVERS)
const isSide = oneOf(['ally', 'enemy'])
const isCount: Check = (value) => Number.isInteger(value) && Number(value) > 0

// The measures each word goes by. An entry has to give every one of them, and no
// other, so that a forgotten or misplaced one is refused instead of read as none.
interface Measures {
  needs?: Checks
  takes?: Checks
}
const WITHIN: Checks = { within: isNumber }
const TILES: Checks = { tiles: isNumber }
const ROUND: Checks = { round: isRound }

const SLIDES: Checks = {
  slides: (value) => fits(value, { seconds: isNumber, steps: isCount }),
}

const PICKS: Readonly<Record<PickWord, Measures>> = {
  order: { takes: { rearmost: isTrue, side: isSide } },
  'attack-target': { takes: { ...WITHIN, orNearest: isTrue } },
  nearest: { needs: WITHIN, takes: { another: isTrue } },
  lane: { takes: { rearmost: isTrue } },
  places: { needs: { places: listOf(listOf(isStep)) } },
  densest: { needs: WITHIN },
  marked: {},
  'far-side': { needs: TILES },
  thirds: {},
  partner: { needs: { partner: isText } },
}
const GROUPS: Readonly<Record<GroupWord, Measures>> = {
  around: { needs: WITHIN },
  'around-picks': { needs: WITHIN },
  everyone: {},
  enemies: {},
  allies: {},
  lane: {},
  'marked-enemies': {},
  'marked-once': {},
  'other-picks': {},
  outsiders: { needs: { pickOf: isSlot } },
}
const LANDINGS: Readonly<Record<LandingWord, Measures>> = {
  'beside-target': { needs: ROUND },
  'thrown-back': { needs: { ...WITHIN, ...TILES, angle: isNumber } },
  densest: { needs: WITHIN },
  'lane-end': {},
  'lane-ground': {},
  mirror: {},
  ahead: { needs: TILES },
  away: { needs: TILES },
  'own-side': {},
  'beside-puller': {},
  'onto-target': {},
  'past-target': { needs: ROUND },
}
// `null` is the hero's own tile.
const PLACES: Checks = { places: listOf((value) => value === null || isStep(value)) }
// Where a unit goes that finds none of its places free: by a rule that needs no
// measure of its own, so never by its places again.
const isElse: Check = (value) =>
  isStep(value) ||
  value === 'taken' ||
  (oneOf(ARRIVAL_WORDS)(value) && !ARRIVALS[value as ArrivalWord].needs)
const ARRIVALS: Readonly<Record<ArrivalWord, Measures>> = {
  'target-tile': {},
  front: {},
  'front-or-flank': { needs: WITHIN },
  'short-of-target': {},
  'own-tile': {},
  'nearest-ahead': {},
  'nearest-behind': {},
  places: { needs: PLACES, takes: { else: isElse } },
  densest: { needs: WITHIN },
}
const measuresOf = <W extends string>(words: Readonly<Record<W, Measures>>, word: unknown) =>
  typeof word === 'string' && Object.hasOwn(words, word) ? words[word as W] : undefined

const EFFECTS: Readonly<Record<OpeningEffect['effect'], Measures>> = {
  pick: {},
  move: {
    needs: { to: oneOf(LANDING_WORDS) },
    takes: { settled: isTrue, strikesNext: isTrue },
  },
  pull: { needs: { on, to: oneOf(LANDING_WORDS) }, takes: SLIDES },
  push: { needs: { on, to: oneOf(LANDING_WORDS) }, takes: SLIDES },
  swap: { needs: { on, ...ROUND } },
  hit: { needs: { on } },
  protect: {
    needs: { on, type: oneOf(PROTECTIONS), seconds: isLength },
    takes: { from: oneOf(['everyone']), last: isTrue },
  },
  hold: { needs: { on, seconds: isLength } },
  silence: { needs: { on, seconds: isNumber } },
  ban: { needs: { on, seconds: isLength } },
  stop: { needs: { on, seconds: isNumber }, takes: { type: oneOf(STOPS) } },
  range: { needs: { on, amount: isNumber, seconds: isLength } },
  energy: { needs: { on, amount: isNumber } },
  summon: {
    needs: {
      unit: (value) => typeof value === 'number' && summonOf(value) !== undefined,
      to: oneOf(ARRIVAL_WORDS),
    },
    takes: { untouched: isTrue, passable: isTrue },
  },
  area: { needs: { seconds: isLength }, takes: { rocks: isTrue } },
  seal: { needs: { seconds: isLength } },
}

const WAITS: Readonly<Record<OpeningWait['waits'], Checks>> = {
  'enemy-ultimate': {
    type: oneOf(PROTECTIONS),
    seconds: isNumber,
    resumes: isNumber,
    skips: isNumber,
  },
  'ally-buffs': {},
}

// Whether a value has what each of `parts` needs, and beside that only what they
// take.
const fitsAll = (value: unknown, parts: readonly (Measures | undefined)[]): boolean =>
  fits(
    value,
    Object.assign({}, ...parts.map((part) => part?.needs)) as Checks,
    Object.assign({}, ...parts.map((part) => part?.takes)) as Checks,
  )

const GROUP: Checks = { who: oneOf(GROUP_WORDS), ranged: isTrue, sparesPicks: isTrue }

const isEffect: Check = (value) => {
  if (!isRecord(value)) return false
  const { effect, on, to, who } = value
  const own = measuresOf(EFFECTS, effect)
  if (!own) return false
  return fitsAll(value, [
    { needs: { effect: isText }, takes: { at: isNumber, slot: isSlot, level: isNumber } },
    own,
    effect === 'summon' ? measuresOf(ARRIVALS, to) : measuresOf(LANDINGS, to),
    on === 'group' ? { takes: GROUP } : undefined,
    measuresOf(GROUPS, who),
  ])
}

const isPickRule: Check = (value) =>
  isRecord(value) &&
  fitsAll(value, [
    {
      takes: {
        by: oneOf(PICK_WORDS),
        start: isTrue,
        noSummons: isTrue,
        orSelf: isTrue,
      },
    },
    // A skill file that names the pick also says whom it passes over.
    ...(value.by === undefined
      ? [{ takes: { side: isSide } }]
      : [{ takes: { passesOver: oneOf(['nobody', 'unmovable']) } }, measuresOf(PICKS, value.by)]),
  ])

// A cast carries units off once. Before the battle they are on their way by the
// first turns, so such a push says how long it takes and has no time of its own.
const carriesWell = ({ stage, effects }: OpeningCast): boolean => {
  const carrying = effects.filter(({ effect }) => effect === 'push' || effect === 'pull')
  const slides = carrying.filter((effect) => 'slides' in effect)
  if (slides.length > 1) return false
  return stage === 'turn' || (carrying.length === slides.length && slides.every((e) => !e.at))
}

const isEntry = (value: unknown): value is OpeningEntry => {
  if (!isRecord(value)) return false
  if ('waits' in value) {
    const waits = { waits: oneOf(Object.keys(WAITS)), slot: isSlot }
    return fits(value, { ...waits, ...WAITS[value.waits as OpeningWait['waits']] })
  }
  const alone = Array.isArray(value.needs) && value.needs.includes('alone')
  const isCast = fits(
    value,
    {
      stage: oneOf(STAGES),
      slot: isSlot,
      effects: listOf(isEffect),
      ...(alone ? WITHIN : {}),
    },
    {
      needs: listOf(oneOf(NEEDS)),
      picks: isPickRule,
      byItself: isTrue,
      onHit: isTrue,
      energy: isNumber,
      mode: isMode,
      freeze: isNumber,
    },
  )
  return isCast && carriesWell(value as unknown as OpeningCast)
}

/* The heroes this version can play, and the names of those it cannot. */
export function readOpeningTable(heroes: unknown): { table: OpeningTable; unread: string[] } {
  const table = new Map<string, readonly OpeningEntry[]>()
  const unread: string[] = []
  for (const [hero, entries] of Object.entries(isRecord(heroes) ? heroes : {})) {
    if (Array.isArray(entries) && entries.every(isEntry)) {
      table.set(hero, entries)
    } else unread.push(hero)
  }
  return { table, unread }
}
