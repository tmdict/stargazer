import { expect, test } from 'vitest'

import { gridStyles as orderBoards } from '@/content/rule/OpeningOrder.data'
import { gridStyles as thaneBoards } from '@/content/skill/thane/Thane.data'
import { toSynergyId } from '@/lib/characters/synergy'
import { COMPANION_ID_OFFSET } from '@/lib/characters/unitIds'
import { loadCharacters } from '@/lib/dataLoader'
import { Grid } from '@/lib/grid'
import { MAPS } from '@/lib/maps'
import { readAttackRules } from '@/lib/opening/attackRules'
import { playOpening, type OpeningNote, type OpeningStep } from '@/lib/opening/engine'
import { arrivalTile, landingTile } from '@/lib/opening/landing'
import { openingOrder } from '@/lib/opening/order'
import { attackRuleOf, OPENING_IN_PACK, OPENING_TABLE } from '@/lib/opening/pack'
import { summonOf } from '@/lib/opening/summons'
import { readOpeningTable } from '@/lib/opening/table'
import { hasSkill } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'

const { ALLY, ENEMY } = Team
const heroes = loadCharacters()

// Every entry here is made up, and so are the units that have them: melee heroes
// with no skill of their own on the board stand in for them.
const PLAYERS = [
  'puller',
  'boxer',
  'leaper',
  'duelist',
  'striker',
  'picker',
  'giver',
  'banner',
  'stopper',
  'answerer',
  'caster',
  'one',
  'two',
  'three',
]
const standIns = heroes.filter(
  ({ id, range, energy }) =>
    range === 1 &&
    !hasSkill(id) &&
    !attackRuleOf(id) &&
    energy.reduce((sum, amount) => sum + amount, 0) < 500,
)
const byName = new Map([
  ...heroes.map((hero) => [hero.name, hero] as const),
  ...PLAYERS.map((name, i) => [name, standIns[i]!] as const),
])
const idOf = (name: string): number => byName.get(name)!.id
// The one hero with a skill of its own here, since a group with no rule is
// whoever stands on the tiles a skill marks.
const PUSHER = 'kulu'

type Spots = Record<string, [tile: number, team: Team]>
type Entries = Record<string, unknown[]>

const tableOf = (entries: Entries) =>
  readOpeningTable(
    Object.fromEntries(Object.entries(entries).map(([name, own]) => [byName.get(name)!.name, own])),
  ).table

const unitsOf = (spots: Spots) =>
  Object.entries(spots).map(([name, [tile, team]]) => ({ id: idOf(name), team, tile }))

// Plays a formation, and returns each step with its units by name.
function play(spots: Spots, entries: Entries, attacker = ALLY, map = 'arena1') {
  const { steps, notes, units } = playOpening({
    map: MAPS[map]!,
    units: unitsOf(spots),
    attacker,
    table: tableOf(entries),
  })
  const names = new Map(
    units.map((unit) => [unit.number, Object.keys(spots).find((n) => idOf(n) === unit.id)!]),
  )
  const of = (name: string) => [...names].find(([, other]) => other === name)![0]
  const line = ({ when, unit, events, passedOver }: OpeningStep) => ({
    when,
    unit: names.get(unit),
    events: events.map((event) => ({
      kind: event.kind,
      ...('units' in event ? { units: event.units.map((n) => names.get(n)) } : {}),
      ...('spared' in event && event.spared.length
        ? { spared: event.spared.map((s) => names.get(s.unit)) }
        : {}),
    })),
    ...(passedOver.length ? { passedOver: passedOver.map((s) => names.get(s.unit)) } : {}),
  })
  const unitAt = (name: string, step: number) =>
    steps[step]!.board.find((unit) => unit.number === of(name))!
  return {
    steps: steps.map(line),
    notes: notes as OpeningNote[],
    tileOf: (name: string, step = steps.length - 1) => unitAt(name, step).tile,
    hindrances: (name: string, step: number) => unitAt(name, step).hindrances,
    of,
  }
}

const protect = (type: string, on = 'self', seconds: number | null = null) => ({
  effect: 'protect',
  type,
  on,
  seconds,
})
const turn = (effects: object[], more: object = {}) => ({
  stage: 'turn',
  slot: 'skill2',
  ...more,
  effects,
})
const ROUND = [0, 1, 2, 3, 4, 5]
const NEAREST = { by: 'nearest', within: 9 }
const FRONTMOST = { by: 'order' }
const REARMOST = { by: 'order', rearmost: true }
const TEAMMATE = { by: 'order', side: 'ally' }

const SHIELDED = [{ stage: 'setup', slot: 'ultimate', effects: [protect('invincible')] }]
const PULL = [
  turn([{ effect: 'pick' }, { effect: 'pull', on: 'target', to: 'beside-puller', at: 1.5 }], {
    needs: ['target', 'no-reach'],
    picks: NEAREST,
  }),
]
const BOX = [
  {
    stage: 'start',
    slot: 'skill2',
    picks: TEAMMATE,
    effects: [protect('invincible', 'target', 3), { effect: 'stop', on: 'target', seconds: 3 }],
  },
]
const LEAP = [
  turn([
    { effect: 'move', to: 'ahead', tiles: 2, at: 0.75 },
    { effect: 'stop', on: 'group', who: 'around', within: 1, at: 0.75, seconds: 5 },
  ]),
]
const STRIKE = turn(
  [
    { effect: 'pick' },
    { effect: 'move', to: 'past-target', round: ROUND, at: 0.75, settled: true, strikesNext: true },
    { effect: 'hit', on: 'target', at: 0.75 },
  ],
  { needs: ['target'], picks: NEAREST },
)

test('units act in the order the Opening order rule shows', () => {
  const label = orderBoards.order.numericLabel as Record<string, number>
  const units = Object.keys(label).map((tile) => ({
    tile: Number(tile),
    team: Number(tile) < 20 ? ALLY : ENEMY,
  }))
  const tiles = (attacker: Team) => openingOrder(units, attacker).map((unit) => unit.tile)
  const drawn = units.map((unit) => unit.tile).sort((a, b) => label[a]! - label[b]!)
  expect(tiles(ALLY)).toEqual(drawn)
  expect(tiles(ENEMY)).toEqual([...drawn.slice(13), ...drawn.slice(0, 13)])
})

test('a hero whose entry this version cannot play counts as not worked out', () => {
  const [pull] = PULL
  const cannotRead = (entry: unknown) => readOpeningTable({ hero: [entry] }).unread.length === 1
  const does = (effect: object) => cannotRead(turn([effect]))
  const summon = { effect: 'summon', unit: COMPANION_ID_OFFSET + 47 }

  expect(cannotRead(pull)).toBe(false)
  expect(cannotRead({ ...pull, stage: 'encore' })).toBe(true)
  expect(cannotRead({ ...pull, needs: ['moonlight'] })).toBe(true)
  expect(cannotRead({ ...pull, mode: 'spelbind' })).toBe(true)
  expect(cannotRead({ ...pull, picks: { by: 'mood' } })).toBe(true)
  expect(does({ effect: 'teleport' })).toBe(true)
  expect(does({ effect: 'pick', on: 'self' })).toBe(true)
  expect(does({ ...protect('immune'), from: 'allies' })).toBe(true)

  const { notes, of } = play({ one: [8, ALLY], two: [40, ENEMY] }, { one: [], two: [{}] })
  expect(notes).toContainEqual({ kind: 'unread', units: [of('two')] })

  // Before the battle a push says how long it takes. A time of its own would land it
  // after the first turns.
  const slides = { seconds: 1, steps: 5 }
  const push = { effect: 'push', on: 'group', to: 'own-side', who: 'everyone' }
  const early = (...effects: object[]) => cannotRead({ stage: 'prepare', slot: 'ex', effects })
  expect(early({ ...push, slides })).toBe(false)
  expect(early({ ...push, slides, at: 1 })).toBe(true)
  expect(early({ ...push, at: 1 })).toBe(true)
  expect(early({ ...push, slides }, { ...push, slides })).toBe(true)

  // A measure that is forgotten, or that nothing goes by, would play as if the
  // rule had none.
  expect(cannotRead({ ...pull, picks: { by: 'nearest' } })).toBe(true)
  expect(cannotRead({ ...pull, needs: ['alone'] })).toBe(true)
  expect(cannotRead({ ...pull, within: 4 })).toBe(true)
  expect(does({ effect: 'move', to: 'ahead' })).toBe(true)
  expect(does({ effect: 'move', to: 'mirror', tiles: 4 })).toBe(true)
  expect(does({ effect: 'hit', on: 'group', who: 'around' })).toBe(true)
  expect(does({ effect: 'hit', on: 'target', who: 'enemies' })).toBe(true)
  // An order round a target without all six directions would skip a tile, and one
  // that is no direction would break the list.
  const beside = (round: unknown) => does({ effect: 'move', to: 'beside-target', round })
  expect([ROUND, [0, 1, 2], [0, 1, 2, 3, 4, 4], [0.5, 1, 2, 3, 4, 5]].map(beside)).toEqual([
    false,
    true,
    true,
    true,
  ])
  // A unit that finds no place free would look for one there without end.
  expect(does({ ...summon, to: 'places', places: [0], else: 'front' })).toBe(false)
  expect(does({ ...summon, to: 'places', places: [0], else: 'places' })).toBe(true)
})

test('an attack rule this version cannot follow is named, and none of it is used', () => {
  const { rules, unread } = readAttackRules({
    one: { pick: 'farthest', anywhere: true },
    two: { pick: 'fathest' },
    three: { pick: 'nearest', wallsBlock: 'yes' },
  })
  expect([...rules.keys()]).toEqual(['one'])
  expect(unread).toEqual(['two', 'three'])
})

test('a pick passes over a unit that cannot be picked, and a move later in the opening counts', () => {
  const spots: Spots = { puller: [8, ALLY], one: [33, ENEMY], two: [36, ENEMY] }
  const { steps, tileOf } = play(spots, { puller: PULL, one: SHIELDED })
  expect(steps.slice(1)).toEqual([
    {
      when: 'turn',
      unit: 'puller',
      events: [{ kind: 'pick', units: ['two'] }],
      passedOver: ['one'],
    },
    { when: 1.5, unit: 'puller', events: [{ kind: 'pull', units: ['two'] }] },
  ])
  expect(tileOf('two', 1)).toBe(36)
  expect(tileOf('two')).toBe(15)
})

test('a teammate is passed over only when its protection keeps off its own side too', () => {
  const box = [{ ...BOX[0]!, needs: ['target'] }]
  const shielded = (from: object) => [
    { stage: 'setup', slot: 'skill2', effects: [{ ...protect('invincible'), ...from }] },
  ]
  const everyone = { one: shielded({ from: 'everyone' }), boxer: box }
  const pair: Spots = { boxer: [1, ALLY], one: [9, ALLY] }
  const boxes = (entries: Entries) => play({ ...pair, two: [4, ALLY] }, entries).steps.at(-1)

  expect(boxes({ one: shielded({}), boxer: box })!.events[0]!.units).toEqual(['one'])
  expect(boxes(everyone)).toMatchObject({ passedOver: ['one'] })
  expect(boxes(everyone)!.events[0]!.units).toEqual(['two'])

  const { notes, of } = play(pair, everyone)
  expect(notes).toContainEqual({
    kind: 'left-out',
    unit: of('boxer'),
    slot: 'skill2',
    reason: 'target',
    passedOver: [{ unit: of('one'), type: 'invincible' }],
  })
})

test('protection is looked at again when an effect lands', () => {
  const late = [turn([{ ...protect('unaffected'), at: 0.5 }])]
  const { steps, tileOf } = play(
    { puller: [8, ALLY], one: [40, ENEMY] },
    { puller: PULL, one: late },
  )
  expect(steps.at(-1)!.events).toEqual([{ kind: 'pull', units: [], spared: ['one'] }])
  expect(tileOf('one')).toBe(40)
})

test("an ally's hold on a hero moves its first turn and its later effects back", () => {
  const early = [
    {
      stage: 'start',
      slot: 'skill2',
      picks: FRONTMOST,
      effects: [{ effect: 'pick' }, { effect: 'silence', on: 'first-target', at: 0.5, seconds: 2 }],
    },
  ]
  const boxed: Spots = { boxer: [1, ALLY], one: [40, ENEMY] }
  const held = play({ ...boxed, duelist: [8, ALLY] }, { duelist: early, boxer: BOX })
  expect(held.steps.map((step) => [step.when, step.unit])).toEqual([
    ['before', 'duelist'],
    ['before', 'boxer'],
    [3.5, 'duelist'],
  ])

  const leap = play({ ...boxed, leaper: [8, ALLY] }, { leaper: LEAP, boxer: BOX })
  expect(leap.steps.at(-1)!.when).toBe(3.75)

  // Who is in reach by then is not known, so the pull is only spoken of.
  const pull = play({ ...boxed, puller: [8, ALLY] }, { puller: PULL, boxer: BOX })
  expect(pull.steps).toHaveLength(1)
  expect(pull.notes).toContainEqual(expect.objectContaining({ kind: 'left-out', reason: 'later' }))
})

test("an enemy's stun breaks off what a hero is in the middle of", () => {
  // The leap goes from 26 to beside the puller, before the pull lands.
  const { steps, notes, of, tileOf } = play(
    { puller: [8, ALLY], leaper: [26, ENEMY], one: [40, ENEMY] },
    { puller: PULL, leaper: LEAP },
  )
  expect(steps.at(-1)).toMatchObject({ when: 0.75, unit: 'leaper' })
  expect(steps.at(-1)!.events).toContainEqual({ kind: 'stop', units: ['puller'] })
  expect(notes).toContainEqual({
    kind: 'cut-short',
    unit: of('puller'),
    slot: 'skill2',
  })
  expect(tileOf('one')).toBe(40)
})

const BAN = [
  {
    stage: 'prepare',
    slot: 'ex',
    picks: FRONTMOST,
    effects: [{ effect: 'ban', on: 'target', seconds: null }],
  },
]

test('a full Ultimate comes before a skill below it, unless it is banned', () => {
  const below = [{ ...PULL[0], needs: ['no-ultimate'] }]
  const giver = [
    {
      stage: 'start',
      slot: 'ex',
      picks: TEAMMATE,
      effects: [{ effect: 'energy', on: 'target', amount: 1000 }],
    },
  ]
  const spots: Spots = { puller: [8, ALLY], giver: [1, ALLY], banner: [40, ENEMY] }
  const pulls = (entries: Entries) =>
    play(spots, entries).steps.some((step) => step.events.some((event) => event.kind === 'pull'))
  expect(pulls({ puller: below })).toBe(true)
  expect(pulls({ puller: below, giver })).toBe(false)
  expect(pulls({ puller: below, giver, banner: BAN })).toBe(true)
})

test('a protected hero is still banned, but not stunned', () => {
  const both = [
    turn(
      [
        { effect: 'ban', on: 'target', seconds: null },
        { effect: 'stop', on: 'target', seconds: 2 },
      ],
      { picks: { ...FRONTMOST, passesOver: 'nobody' } },
    ),
  ]
  const { steps } = play({ banner: [8, ALLY], one: [40, ENEMY] }, { banner: both, one: SHIELDED })
  expect(steps.at(-1)!.events).toEqual([
    { kind: 'ban', units: ['one'] },
    { kind: 'stop', units: [], spared: ['one'] },
  ])
})

test('a hero who is picked last is picked once nobody else is left', () => {
  const last = [{ stage: 'setup', slot: 'ex', effects: [protect('low-priority')] }]
  const picker = [turn([{ effect: 'pick' }], { picks: FRONTMOST })]
  const picked = (spots: Spots) =>
    play({ picker: [8, ALLY], one: [33, ENEMY], ...spots }, { picker, one: last })
      .steps.at(-1)!
      .events.flatMap((event) => event.units)
  expect(picked({ two: [44, ENEMY] })).toEqual(['two'])
  expect(picked({})).toEqual(['one'])
})

test('a hero with an enemy near it is still alone, one with a teammate is not', () => {
  const alone = [turn([protect('unaffected')], { needs: ['alone'], within: 2 })]
  const steps = (tile: number, team: Team) =>
    play({ one: [16, ALLY], two: [tile, team] }, { one: alone }).steps.length
  // Tile 24 is two tiles from 16, and 33 is three.
  expect(steps(24, ENEMY)).toBe(1)
  expect(steps(24, ALLY)).toBe(0)
  expect(steps(33, ALLY)).toBe(1)
})

test('a push to its own side throws a unit straight back, and past a wall round it, its own right first', () => {
  const grid = new Grid(undefined, MAPS.arena2)
  const thrown = (team: Team, tile: number) =>
    landingTile('own-side', {
      grid,
      unit: { team: ALLY, tile: 9, number: 1, range: 5 },
      target: { team, tile, number: 2, range: 1 },
      taken: new Set([tile]),
      others: [],
    })
  expect([21, 19, 18].map((tile) => thrown(ALLY, tile))).toEqual([14, 16, 8])
  expect([25, 27, 28].map((tile) => thrown(ENEMY, tile))).toEqual([32, 30, 38])
})

const PUSH = {
  effect: 'push',
  on: 'group',
  to: 'own-side',
  slides: { seconds: 0.5, steps: 2 },
}
const EARLY_PUSH = [{ stage: 'prepare', slot: 'skill2', effects: [PUSH] }]

// Guards against a push that moved the pusher's own protected teammates.
test('a push from before the battle spares who is protected then on either team, and lands after the first turns', () => {
  const early = [{ stage: 'start', slot: 'ex', effects: [protect('unaffected')] }]
  const { steps, tileOf } = play(
    { [PUSHER]: [9, ALLY], one: [21, ALLY], two: [23, ENEMY] },
    { [PUSHER]: EARLY_PUSH, one: early },
  )
  expect(steps.at(-1)).toMatchObject({
    when: 0.25,
    events: [{ kind: 'push', units: ['two'], spared: ['one'] }],
  })
  expect(tileOf('two', 0)).toBe(23)
  expect(tileOf('two')).toBe(30)
})

// Guards against a protection from a first turn that always came too late. A
// unit on 23 counts as on its own tile until the second half of the slide.
test('a protection against control effects ends a slide halfway, until the unit has had its first turn', () => {
  const tileAfter = (protection: object, spot: Spots[string] = [23, ENEMY]) =>
    play(
      { [PUSHER]: [9, ALLY], one: spot },
      { [PUSHER]: EARLY_PUSH, one: [turn([protection])] },
    ).tileOf('one')
  expect(tileAfter(protect('unaffected'))).toBe(23)
  expect(tileAfter(protect('steadfast'))).toBe(30)
  // One that comes at the end of the unit's first turn.
  expect(tileAfter({ ...protect('unaffected'), last: true })).toBe(30)
  // Halfway from 21 is on the next tile already.
  expect(tileAfter(protect('unaffected'), [21, ALLY])).toBe(14)

  // Given by a teammate, who acts before the unit on 22 and after it on 24.
  const given = [turn([{ effect: 'pick' }, protect('immune', 'target')], { picks: TEAMMATE })]
  const tileBeside = (giver: number) =>
    play(
      { [PUSHER]: [9, ALLY], one: [23, ENEMY], giver: [giver, ENEMY] },
      { [PUSHER]: EARLY_PUSH, giver: given },
    ).tileOf('one')
  expect([22, 24].map(tileBeside)).toEqual([23, 30])
})

// Guards against a pushed hero who was shown acting before the push was over,
// and against one held back whose skill waits for no turn.
test('a push from before the battle holds back the first turn of a unit that is off its tile by then, but not what starts by itself', () => {
  const onTurn = (more: object = {}) => turn([protect('immune')], more)
  const { steps, notes, of } = play(
    { [PUSHER]: [9, ALLY], one: [21, ALLY], two: [23, ENEMY] },
    { [PUSHER]: EARLY_PUSH, one: [onTurn(), onTurn({ byItself: true })], two: [onTurn()] },
  )
  expect(steps.map(({ when, unit }) => [when, unit])).toEqual([
    ['turn', 'one'],
    ['turn', 'two'],
    [0.25, PUSHER],
    [0.5, 'one'],
  ])
  expect(notes).toEqual([{ kind: 'pushed', unit: of('one') }])
})

// Tile 28 is beside 21, and two tiles from the 14 that the unit on it slides to.
test('whoever acts after a sliding unit finds it on its new tile, and whoever acts before on its old one', () => {
  const strike = [turn([protect('unaffected')], { needs: ['reach'] })]
  const strikes = (attacker: Team) =>
    play(
      { [PUSHER]: [9, ALLY], one: [21, ALLY], striker: [28, ENEMY] },
      { [PUSHER]: EARLY_PUSH, striker: strike },
      attacker,
    ).steps.some((step) => step.when === 'turn')
  expect([ENEMY, ALLY].map(strikes)).toEqual([true, false])
})

// Pulls whoever is near the tile with the most enemies, as an Ultimate that stops
// the clock.
const GATHER = [
  turn([{ effect: 'pull', on: 'target', to: 'densest', within: 2, at: 3 }], {
    freeze: 3,
    picks: { by: 'densest', within: 2 },
  }),
]

// Guards against a slide that was dropped when its hero was stopped, and one
// that moved a unit again after a pull: on from there, or back to its own way.
test('a slide from before the battle goes on without its hero, and ends for a unit that is pulled', () => {
  const stop = [turn([{ effect: 'stop', on: 'group', who: 'enemies', seconds: 4 }])]
  const { steps, tileOf } = play(
    {
      [PUSHER]: [9, ALLY],
      caster: [2, ALLY],
      one: [21, ALLY],
      two: [23, ENEMY],
      stopper: [16, ENEMY],
    },
    { [PUSHER]: EARLY_PUSH, caster: GATHER, stopper: stop },
  )
  const pulled = tileOf('two', 0)
  expect(steps.at(-1)).toMatchObject({ when: 0.25, events: [{ kind: 'push', units: ['one'] }] })
  expect(tileOf('two')).toBe(pulled)

  // One that would be off its tile by its own first turn. The first is the nearest
  // enemy to the 13 it is pulled to, and the second to the 14 it was sliding to.
  const off = play(
    {
      [PUSHER]: [9, ALLY],
      picker: [21, ALLY],
      caster: [44, ENEMY],
      one: [16, ENEMY],
      two: [5, ENEMY],
    },
    {
      [PUSHER]: EARLY_PUSH,
      picker: [turn([{ effect: 'pick' }], { picks: NEAREST })],
      caster: GATHER,
    },
    ENEMY,
  )
  expect(off.steps.at(-1)).toMatchObject({ unit: 'picker', events: [{ units: ['one'] }] })
})

// Guards against a first turn taken with those a pull carries already on its tile.
test('a unit that acts while a pull carries others finds them on their old tiles', () => {
  const pull = { effect: 'pull', on: 'target', to: 'densest', within: 2, at: 3 }
  const { steps, tileOf } = play(
    { caster: [30, ENEMY], picker: [35, ENEMY], one: [13, ALLY], two: [22, ALLY] },
    {
      caster: [
        turn([{ ...pull, slides: { seconds: 1, steps: 5 } }], {
          freeze: 3,
          picks: { by: 'densest', within: 2 },
        }),
      ],
      picker: [turn([{ effect: 'pick' }], { picks: NEAREST })],
    },
    ENEMY,
  )
  expect(steps).toMatchObject([
    { when: 'turn', unit: 'picker', events: [{ units: ['one'] }] },
    { when: 1, unit: 'caster', events: [{ kind: 'pull' }] },
  ])
  expect(tileOf('two')).toBe(tileOf('one'))
})

// Guards against a unit that a push took off the tile where a pull was holding it.
test('a pull stops the slide of a unit that already stands where it gathers', () => {
  const pull = { effect: 'pull', on: 'target', to: 'densest', within: 1, at: 3 }
  const { steps } = play(
    { [PUSHER]: [2, ALLY], caster: [3, ALLY], one: [23, ENEMY] },
    {
      [PUSHER]: EARLY_PUSH,
      caster: [
        turn([{ ...pull, slides: { seconds: 1, steps: 5 } }], {
          freeze: 3,
          picks: { by: 'densest', within: 1 },
        }),
      ],
    },
  )
  expect(steps).toEqual([])
})

// Guards against a unit that stood on another tile with no step to say so.
test('a push that a pull took over is told as far as it went when the unit then stops the pull', () => {
  const pull = { effect: 'pull', on: 'target', to: 'densest', within: 2, at: 3 }
  const { steps, tileOf } = play(
    { [PUSHER]: [9, ALLY], one: [21, ALLY], caster: [44, ENEMY] },
    {
      [PUSHER]: EARLY_PUSH,
      one: [turn([protect('unaffected')], { byItself: true })],
      caster: [
        turn([{ ...pull, slides: { seconds: 1, steps: 5 } }], {
          freeze: 3,
          picks: { by: 'densest', within: 2 },
        }),
      ],
    },
    ENEMY,
  )
  expect(steps).toMatchObject([
    { unit: 'one' },
    { when: 0.25, events: [{ kind: 'push', units: ['one'] }] },
    { when: 1, events: [{ kind: 'pull', spared: ['one'] }] },
  ])
  expect([0, 1, 2].map((step) => tileOf('one', step))).toEqual([21, 14, 14])
})

// Guards against later effects of a skill that slides others, which went ahead of
// everyone who acts at that moment.
test("what follows a slide comes on its hero's own turn", () => {
  const hold = { effect: 'hold', on: 'group', who: 'enemies', at: 6, seconds: 1 }
  const { steps } = play(
    { one: [21, ALLY], caster: [30, ENEMY] },
    {
      one: [turn([{ ...protect('unaffected'), at: 3 }])],
      caster: [
        turn(
          [
            {
              effect: 'pull',
              on: 'target',
              to: 'densest',
              within: 3,
              at: 3,
              slides: { seconds: 1, steps: 5 },
            },
            hold,
          ],
          { freeze: 3, picks: { by: 'densest', within: 3 } },
        ),
      ],
    },
  )
  expect(steps.at(-1)).toMatchObject({
    when: 3,
    unit: 'caster',
    events: [{ kind: 'hold', units: [], spared: ['one'] }],
  })
})

// Guards against a hero shown going for an enemy it had no way to yet.
test('a hero the others close in picks nobody, or the nearest where its skill does', () => {
  const first = (orNearest?: true) =>
    play(
      {
        picker: [1, ALLY],
        one: [3, ALLY],
        two: [4, ALLY],
        giver: [6, ALLY],
        striker: [40, ENEMY],
        stopper: [25, ENEMY],
      },
      {
        picker: [
          turn([{ effect: 'pick' }], {
            needs: ['target'],
            picks: { by: 'attack-target', ...(orNearest && { orNearest }) },
          }),
        ],
      },
    )
  expect(first().steps).toEqual([])
  expect(first().notes).toContainEqual(expect.objectContaining({ reason: 'later' }))
  expect(first(true).steps[0]!.events[0]!.units).toEqual(['stopper'])
})

// Guards against a row of enemies that turns round with the hero's side.
test('a pick of one out of each third counts from the same end of the board on either side', () => {
  const picks = (team: Team, other: Team) =>
    play(
      { picker: [23, team], one: [16, other], two: [30, other], three: [26, other] },
      { picker: [turn([{ effect: 'pick' }], { picks: { by: 'thirds' } })] },
    ).steps[0]!.events[0]!.units
  expect([picks(ALLY, ENEMY), picks(ENEMY, ALLY)]).toEqual([
    ['two', 'one', 'three'],
    ['two', 'one', 'three'],
  ])

  // Two on one line are equal in the row, and a sort that keeps their order puts
  // another of them in the last third.
  const spots: Spots = {
    picker: [4, ALLY],
    one: [33, ENEMY],
    two: [37, ENEMY],
    three: [39, ENEMY],
    giver: [42, ENEMY],
    striker: [44, ENEMY],
  }
  const tied = play(
    spots,
    { picker: [turn([{ effect: 'pick' }], { picks: { by: 'thirds' } })] },
    ENEMY,
  )
  expect(tied.steps[0]!.events[0]!.units).toEqual(['giver', 'one', 'two'])
})

// Guards against a second pick that names the first target again: as the nearest, or
// as the second nearest once its push has made it that.
test('a hero who picks another passes over its first target, wherever that is by then', () => {
  const push = { effect: 'push', on: 'target', to: 'thrown-back', tiles: 3, within: 9, angle: 9 }
  const second = (...pushes: object[]) =>
    play(
      { picker: [2, ALLY], one: [9, ENEMY], two: [16, ENEMY], three: [44, ENEMY] },
      {
        picker: [
          turn([{ effect: 'pick' }, ...pushes], { picks: NEAREST }),
          turn([{ effect: 'pick', at: 2 }], { slot: 'ex', picks: { ...NEAREST, another: true } }),
        ],
      },
    ).steps.at(-1)
  const two = { when: 2, events: [{ kind: 'pick', units: ['two'] }] }
  expect(second()).toMatchObject(two)
  expect(second({ ...push, at: 1 })).toMatchObject(two)
})

const ROCKS = [
  { ...EARLY_PUSH[0]!, effects: [{ effect: 'area', seconds: null, rocks: true }, PUSH] },
]

// Where the caster's pull leaves each unit on a board.
const gathered = (map: string, spots: Spots, entries: Entries) => {
  const { tileOf } = play(spots, { ...entries, caster: GATHER }, ENEMY, map)
  return Object.keys(spots).map((name) => tileOf(name))
}

// Guards against a slide that waited for the end of an Ultimate, which left a
// unit within the pull's reach.
test("a slide goes on while an Ultimate stops the clock, and can take a unit out of its pull's reach", () => {
  // The pusher slides from 21 to 14, and the pull gathers on 27.
  const spots: Spots = { [PUSHER]: [21, ALLY], caster: [42, ENEMY], one: [26, ALLY] }
  expect(gathered('arena3', spots, { [PUSHER]: ROCKS })).toEqual([14, 42, 27])
})

// Guards against a tie broken the ally's way for the tile alone, which pulled a
// unit from out of reach.
test('a pull gathers those it picked on a tile that is near them all', () => {
  const spots: Spots = {
    three: [9, ALLY],
    one: [21, ALLY],
    caster: [44, ENEMY],
    two: [1, ALLY],
  }
  expect(gathered('arena1', spots, {})).toEqual([12, 21, 44, 12])
})

// Guards against a pick that named everyone on a shared tile, the hero itself
// included, and one that found a single unit there.
test('of the units a pull has gathered on one tile, a skill picks only as many as it should', () => {
  const picks = [turn([{ effect: 'pick' }], { needs: ['target'] })]
  const { steps, tileOf } = play(
    {
      one: [16, ALLY],
      two: [9, ALLY],
      saida: [5, ALLY],
      niru: [2, ALLY],
      caster: [37, ENEMY],
      vala: [45, ENEMY],
      lorsan: [44, ENEMY],
      picker: [43, ENEMY],
    },
    {
      caster: GATHER,
      saida: picks,
      niru: picks,
      vala: picks,
      lorsan: picks,
      picker: [turn([{ effect: 'pick' }], { picks: REARMOST })],
    },
    ENEMY,
  )
  expect(new Set(['one', 'two', 'saida', 'niru'].map((name) => tileOf(name))).size).toBe(1)
  const picked = (name: string) => steps.find((step) => step.unit === name)!.events[0]!.units
  expect(picked('vala')).toEqual(['one'])
  expect(picked('saida')).toEqual(['one', 'two'])
  expect(picked('niru')).toEqual(['one'])
  expect(picked('lorsan')).toEqual(['niru', 'one'])
  expect(picked('picker')).toEqual(['one'])
})

// Guards against a tie settled by the tiles units were pulled to.
test('of units equally far after a pull, the first to act is picked', () => {
  const { steps, tileOf } = play(
    {
      caster: [12, ALLY],
      vala: [1, ALLY],
      one: [23, ENEMY],
      two: [24, ENEMY],
      three: [25, ENEMY],
    },
    { caster: GATHER, vala: [turn([{ effect: 'pick' }], { needs: ['target'] })] },
  )
  expect(tileOf('one')).toBeGreaterThan(tileOf('two'))
  expect(steps.at(-1)).toMatchObject({ unit: 'vala', events: [{ units: ['one'] }] })
})

// Guards against a hero who acted being listed with those who do nothing.
test('a hero whose skill reaches nobody is told apart from one with nothing to do', () => {
  const strike = [turn([{ effect: 'hit', on: 'group', who: 'around', within: 1 }])]
  const { notes, of } = play(
    { striker: [1, ALLY], picker: [4, ALLY], one: [40, ENEMY] },
    { striker: strike, picker: [] },
  )
  expect(notes).toContainEqual({ kind: 'missed', units: [of('striker')] })
  expect(notes).toContainEqual({ kind: 'nothing', units: [of('picker')] })
})

// Guards against a tie that went to the tile nearest the top of the board, 45.
test('a strike with no room beside its target lands on the leftmost of the tiles equally far', () => {
  const { tileOf } = play(
    { striker: [18, ALLY], one: [38, ENEMY], two: [40, ALLY], three: [43, ALLY] },
    { striker: [STRIKE] },
    ALLY,
    'arena2',
  )
  expect(tileOf('striker')).toBe(28)
})

test('nobody lands on rocks', () => {
  // The leap goes two tiles straight ahead, from 12 to 26, which only the enemy
  // side's rocks cover.
  const landed = (pusher: [number, Team]) =>
    play(
      { leaper: [12, ALLY], [PUSHER]: pusher, one: [45, ENEMY] },
      { leaper: LEAP, [PUSHER]: ROCKS },
    ).tileOf('leaper')
  expect(landed([1, ALLY])).toBe(26)
  expect(landed([44, ENEMY])).toBe(19)

  // Nor is anyone pulled onto a rock that its own hero still stands on: the best
  // tile but for the rocks is 18.
  const spots: Spots = {
    one: [5, ALLY],
    two: [21, ALLY],
    three: [8, ALLY],
    [PUSHER]: [18, ALLY],
    caster: [25, ENEMY],
  }
  expect(gathered('arena5', spots, { [PUSHER]: ROCKS })[2]).toBe(11)
})

// Two of the hero whose rocks fall, one on each side, among others.
const bothSides = (
  [ally, enemy]: [number, number],
  spots: Spots,
  entries: Entries = {},
  attacker = ALLY,
  map = 'arena1',
) =>
  playOpening({
    map: MAPS[map]!,
    units: [
      { id: idOf(PUSHER), team: ALLY, tile: ally },
      { id: idOf(PUSHER), team: ENEMY, tile: enemy },
      ...unitsOf(spots),
    ],
    attacker,
    table: tableOf({ [PUSHER]: ROCKS, ...entries }),
  }).steps

// Guards against the second side's rocks throwing a unit on from where the first
// one's had thrown it.
test('rocks on either side throw a unit in the middle row once', () => {
  const steps = bothSides([3, 43], { one: [23, ENEMY] })
  expect(steps.flatMap((step) => step.moves)).toEqual([{ unit: 2, from: 23, to: 30 }])
})

// Guards against a slide worked out anew once the other side's rocks were down
// too. Nobody's rocks but the ally side's lie when a unit on 18 is thrown off.
test("the ally side's rocks fall first, and the other side's turn aside nobody thrown by then", () => {
  const spots: Spots = { one: [18, ENEMY], two: [28, ALLY] }
  for (const attacker of [ALLY, ENEMY]) {
    const thrown = bothSides([3, 43], spots, {}, attacker, 'arena4')
      .flatMap((step) => step.moves.map(({ from, to }) => [from, to]))
      .sort()
    expect(thrown).toEqual([
      [18, 25],
      [28, 14],
    ])
  }
})

test('rocks fall once their hero is out of its box, or at once when the other side has the hero free', () => {
  const { steps } = play(
    { [PUSHER]: [8, ALLY], boxer: [1, ALLY], one: [23, ENEMY] },
    { [PUSHER]: ROCKS, boxer: BOX },
  )
  expect(steps.slice(1).map((step) => [step.when, step.events[0]!.kind])).toEqual([
    [3, 'area'],
    [3.5, 'push'],
  ])

  const spots: Spots = { boxer: [1, ALLY], one: [20, ENEMY], two: [23, ENEMY] }
  const thrown = bothSides([8, 43], spots, { boxer: BOX }).flatMap(({ when, moves }) =>
    moves.map(({ from }) => [when, from]),
  )
  expect(thrown).toEqual([
    [0.25, 20],
    [0.25, 23],
  ])
})

// Guards against a slide whose second half could still be stopped, and whose first
// could not be before it was set.
test('a push that waited for its hero to leave a box moves a unit by halves too', () => {
  const guard = (at: number) => [turn([{ ...protect('unaffected'), at }])]
  const enemy = (at: number) =>
    play(
      { [PUSHER]: [8, ALLY], boxer: [1, ALLY], one: [23, ENEMY] },
      { [PUSHER]: ROCKS, boxer: BOX, one: guard(at) },
    ).tileOf('one')
  expect([3.25, 3.375].map(enemy)).toEqual([23, 30])

  // One that is off its tile halfway.
  const ally = (at: number) =>
    play(
      { [PUSHER]: [37, ENEMY], boxer: [45, ENEMY], one: [22, ALLY] },
      { [PUSHER]: ROCKS, boxer: BOX, one: guard(at) },
    ).tileOf('one')
  expect([3, 3.125].map(ally)).toEqual([22, 15])
})

test("a Synergy hero's companion is known by the hero's own", () => {
  const companion = 47 + COMPANION_ID_OFFSET
  expect(summonOf(toSynergyId(47) + COMPANION_ID_OFFSET)).toBe(summonOf(companion))
  expect(summonOf(companion)).toBeDefined()
})

test('a hit before a first turn that it brings on does no damage, to its hero or whom that protects', () => {
  const strike = [turn([{ effect: 'pick' }, { effect: 'hit', on: 'target' }], { picks: REARMOST })]
  const given = [
    turn([protect('immune'), protect('immune', 'target')], {
      onHit: true,
      picks: { by: 'places', places: [[0, 1, 2, 3, 4, 5]] },
    }),
  ]
  const hit = (enemies: Spots) =>
    play({ striker: [9, ALLY], ...enemies }, { striker: strike, giver: given }).steps[0]!.events[1]
  expect(hit({ giver: [44, ENEMY] })).toEqual({ kind: 'hit', units: [], spared: ['giver'] })
  expect(hit({ giver: [43, ENEMY], one: [45, ENEMY] })).toMatchObject({ spared: ['one'] })
  expect(hit({ giver: [36, ENEMY], one: [45, ENEMY] })).toEqual({ kind: 'hit', units: ['one'] })
})

// The protection a swap gives its own pair stopped the swap.
test('a skill swaps the pair it hides for that', () => {
  const swap = [
    turn(
      [
        { effect: 'pick' },
        { ...protect('invincible', 'target', 2), at: 0.5 },
        { effect: 'swap', on: 'target', round: ROUND, at: 2 },
      ],
      { needs: ['target'] },
    ),
  ]
  const { tileOf } = play(
    { reinier: [9, ALLY], one: [12, ALLY], two: [33, ENEMY] },
    { reinier: swap },
  )
  expect([tileOf('one'), tileOf('two')]).toEqual([33, 12])
})

test('a landing settled as the skill starts is where the target stood, and another is struck once that cannot be picked', () => {
  const { steps, tileOf } = play(
    { one: [36, ENEMY], two: [44, ENEMY], striker: [1, ALLY] },
    {
      striker: [STRIKE],
      one: [turn([protect('invincible'), { effect: 'move', to: 'mirror', at: 0.25 }])],
    },
  )
  expect(steps.at(-1)!.events).toEqual([{ kind: 'move' }, { kind: 'hit', units: ['two'] }])
  expect([40, 41, 43]).toContain(tileOf('striker'))
})

test("an enemy's early silence holds an opening skill back, but no Ultimate", () => {
  const silence = [
    {
      stage: 'start',
      slot: 'skill2',
      picks: FRONTMOST,
      effects: [{ effect: 'silence', on: 'first-target', at: 0.25, seconds: 2 }],
    },
  ]
  const last = (entry: object) =>
    play(
      { duelist: [9, ALLY], striker: [37, ENEMY] },
      { duelist: silence, striker: [entry] },
    ).steps.at(-1)
  expect(last(STRIKE)).toMatchObject({ when: 3, unit: 'striker' })
  expect(last({ ...STRIKE, freeze: 0 })).toMatchObject({ when: 0.75, unit: 'striker' })
})

const ANSWER = {
  waits: 'enemy-ultimate',
  slot: 'ultimate',
  type: 'unaffected',
  seconds: 4,
  resumes: 2,
  skips: 1,
}
const ultimate = (slot = 'ultimate') => [
  turn([{ effect: 'area', seconds: 5 }], { slot, freeze: 0 }),
]

// An Ultimate cast for free under another skill went past the answer.
test('an answer stops one Ultimate, the first an opponent starts, a free one too', () => {
  const { steps, notes, of } = play(
    { answerer: [2, ALLY], caster: [30, ENEMY], one: [44, ENEMY] },
    { answerer: [ANSWER], caster: ultimate('ex'), one: ultimate() },
  )
  expect(steps.map((step) => step.unit)).toEqual(['answerer', 'one'])
  expect(notes).toEqual([{ kind: 'cut-short', unit: of('caster'), slot: 'ex' }])
})

// A ban let an Ultimate cast for free under another skill through.
test('a ban on Ultimates stops a free one too', () => {
  const { notes, of } = play(
    { caster: [8, ALLY], banner: [40, ENEMY] },
    { caster: ultimate('ex'), banner: BAN },
  )
  expect(notes).toContainEqual(
    expect.objectContaining({ kind: 'left-out', unit: of('caster'), reason: 'banned' }),
  )
})

test('a hero goes on with a first turn its answer broke off, or takes it after the answer', () => {
  const entries = {
    answerer: [ANSWER, turn([protect('invincible', 'self', 3)])],
    caster: ultimate(),
    picker: [turn([{ effect: 'pick' }], { needs: ['target'], picks: FRONTMOST })],
  }
  const turns = (spots: Spots) =>
    play(spots, entries).steps.map(({ when, unit, events }) => [when, unit, events[0]!.units])
  // It can be picked in between, while its first turn protects it no longer.
  expect(turns({ answerer: [2, ALLY], caster: [30, ENEMY], picker: [44, ENEMY] })).toEqual([
    ['turn', 'answerer', ['answerer']],
    ['turn', 'answerer', ['answerer']],
    ['turn', 'picker', ['answerer']],
    [2, 'answerer', ['answerer']],
  ])
  expect(turns({ answerer: [44, ENEMY], caster: [9, ALLY] })).toEqual([
    ['turn', 'answerer', ['answerer']],
    [4, 'answerer', ['answerer']],
  ])
})

// What an Ultimate set going was counted from the start of its cast, and a stun
// after its freeze stopped it.
test("an Ultimate's freeze ends before the next unit acts, and a stop spares what it set going", () => {
  const { steps, notes, of } = play(
    { caster: [9, ALLY], stopper: [37, ENEMY] },
    {
      caster: [
        turn(
          [
            { effect: 'hold', on: 'target', at: 3, seconds: 6 },
            { effect: 'hit', on: 'target', at: 5 },
            { ...protect('unaffected'), at: 5, slot: 'skill3' },
          ],
          { slot: 'ultimate', needs: ['target'], freeze: 3, picks: NEAREST },
        ),
      ],
      stopper: [
        turn([{ effect: 'pick' }, { effect: 'stop', on: 'target', at: 1, seconds: 4 }], {
          picks: NEAREST,
        }),
      ],
    },
  )
  expect(
    steps.map(({ when, unit, events }) => [when, unit, ...events.map(({ kind }) => kind)]),
  ).toEqual([
    ['turn', 'caster', 'hold'],
    ['turn', 'stopper', 'pick'],
    [1, 'stopper', 'stop'],
    [2, 'caster', 'hit'],
  ])
  expect(notes).toEqual([{ kind: 'cut-short', unit: of('caster'), slot: 'ultimate' }])
})

test("an enemy's stop on a hero in a box counts from when the hero is out", () => {
  const stop = [
    turn([
      { effect: 'stop', on: 'group', who: 'enemies', at: 0.25, seconds: 5 },
      { effect: 'area', at: 6, seconds: 1 },
    ]),
  ]
  const { steps, hindrances } = play(
    { boxer: [2, ALLY], striker: [3, ALLY], stopper: [44, ENEMY] },
    { boxer: BOX, striker: [STRIKE], stopper: stop },
  )
  expect(steps.at(-1)).toMatchObject({ when: 8.75, unit: 'striker' })
  // Counted from the stop itself it would be over by then.
  const area = steps.findIndex(({ when }) => when === 6)
  expect(hindrances('striker', area)).toMatchObject([{ kind: 'stop', box: false }])
})

test('a pick by marked tiles takes those a skill marks between a hero and its companion', () => {
  const twins = idOf('elijah-lailah')
  const { steps } = playOpening({
    map: MAPS.arena1!,
    units: [
      { id: twins, team: ALLY, tile: 2 },
      { id: twins + COMPANION_ID_OFFSET, team: ALLY, tile: 13 },
      ...unitsOf({ one: [7, ALLY], two: [4, ALLY] }),
    ],
    attacker: ALLY,
    table: tableOf({
      'elijah-lailah': [turn([{ effect: 'pick' }], { picks: { by: 'marked' } })],
    }),
  })
  // The order is the companion, the unit between them, the other one, the hero.
  expect(steps.map((step) => [step.unit, step.events])).toEqual([
    [4, [{ kind: 'pick', units: [2] }]],
  ])
})

// Both took the earlier of two equal ones: 13 for the pick, 39 for the landing.
test('a mark to the far side and a unit that comes in behind settle a tie as the battle does', () => {
  const mark = [
    {
      stage: 'setup',
      slot: 'ex',
      picks: { by: 'far-side', tiles: 30 },
      effects: [{ effect: 'pick', at: 0.5 }],
    },
  ]
  const spots: Spots = { one: [13, ALLY], two: [12, ALLY], picker: [37, ENEMY] }
  expect(play(spots, { picker: mark }).steps[0]!.events).toEqual([{ kind: 'pick', units: ['two'] }])

  const beside = (team: Team, tile: number, behind: number) =>
    arrivalTile('nearest-behind', {
      grid: new Grid(undefined, MAPS.arena1),
      unit: { team, tile, number: 1, range: 3 },
      taken: new Set([tile, behind]),
      others: [],
    })
  expect(beside(ALLY, 9, 4)).toBe(7)
  expect(beside(ENEMY, 37, 42)).toBe(40)
})

// The note under the skill shows on its boards the order the Opening list goes by.
test.runIf(OPENING_IN_PACK)('a hero lands beside its target in the order its note shows', () => {
  const round = OPENING_TABLE.get('thane')!
    .flatMap((entry) => ('effects' in entry ? entry.effects : []))
    .flatMap((effect) => (effect.effect === 'move' ? (effect.round ?? []) : []))
  const grid = new Grid()
  const boards = Object.entries(thaneBoards).filter(([name]) => name.startsWith('landing'))
  expect(boards).toHaveLength(6)
  for (const [name, board] of boards) {
    const { character, numericLabel } = board as unknown as {
      character: { thane: number; rowan: number }
      numericLabel: Record<string, number>
    }
    const taken = new Set([character.thane, character.rowan])
    const landed: number[] = []
    for (let i = 0; i < 6; i++) {
      const tile = landingTile('beside-target', {
        grid,
        unit: {
          team: name.includes('Enemy') ? ENEMY : ALLY,
          tile: character.thane,
          number: 1,
          range: 1,
        },
        target: { team: ALLY, tile: character.rowan, number: 2, range: 5 },
        taken,
        others: [],
        round,
      })!
      landed.push(tile)
      taken.add(tile)
    }
    expect({ name, landed }).toEqual({
      name,
      landed: Object.keys(numericLabel)
        .map(Number)
        .sort((a, b) => numericLabel[a]! - numericLabel[b]!),
    })
  }
})
