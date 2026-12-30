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

interface Carries {
  to: LandingWord
  on: Receiver
  tiles?: number
  angle?: number
  slides?: { seconds: number; steps: number }
}

export type OpeningEffect = {
  at?: number
  slot?: SlotKey
  level?: number
  within?: number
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
      settled?: true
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
      untouched?: true
      passable?: true
    }
  | { effect: 'area'; seconds: number | null; rocks?: true }
  | { effect: 'seal'; seconds: number | null }
)

export interface PickRule {
  by?: PickWord
  places?: readonly (readonly number[])[]
  another?: true
  orNearest?: true
  partner?: string
  start?: true
  noSummons?: true
  orSelf?: true
  side?: 'ally' | 'enemy'
  rearmost?: true
  passesOver?: 'nobody' | 'unmovable'
  within?: number
  tiles?: number
}

export interface OpeningCast {
  stage: Stage
  slot: SlotKey
  picks?: PickRule
  byItself?: true
  onHit?: true
  needs?: readonly Need[]
  within?: number
  energy?: number
  mode?: string
  freeze?: number
  effects: readonly OpeningEffect[]
}

export interface OpeningAnswer {
  waits: 'enemy-ultimate'
  slot: SlotKey
  type: Protection
  seconds: number
  resumes: number
  skips: number
}

export type OpeningWait = OpeningAnswer | { waits: 'ally-buffs'; slot: SlotKey }

type OpeningEntry = OpeningCast | OpeningWait

export type OpeningTable = ReadonlyMap<string, readonly OpeningEntry[]>

const isLength: Check = (value) => value === null || isNumber(value)
const isStep: Check = (value) => Number.isInteger(value)
const isRound: Check = (value) =>
  Array.isArray(value) && value.length === 6 && [0, 1, 2, 3, 4, 5].every((d) => value.includes(d))

const isSlot = oneOf(SLOT_ORDER)
const isMode = oneOf(
  Object.values(SKILL_MODES).flatMap(({ modes }) => modes.map(({ name }) => name)),
)
const on = oneOf(RECEIVERS)
const isSide = oneOf(['ally', 'enemy'])
const isCount: Check = (value) => Number.isInteger(value) && Number(value) > 0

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
const PLACES: Checks = { places: listOf((value) => value === null || isStep(value)) }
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
    ...(value.by === undefined
      ? [{ takes: { side: isSide } }]
      : [{ takes: { passesOver: oneOf(['nobody', 'unmovable']) } }, measuresOf(PICKS, value.by)]),
  ])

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
