/* The Opening list's steps in words: what a step says, the line under it, and
 * the lines under the list. A name is a part of its own, in its side's colour. */

import { computed } from 'vue'

import { useUnitLabels } from '@/composables/useUnitLabels'
import { unitData } from '@/lib/characters/unitData'
import {
  FULL_ENERGY,
  type OpeningEvent,
  type OpeningNote,
  type OpeningStep,
  type OpeningUnit,
  type Spared,
} from '@/lib/opening/engine'
import { summonOf } from '@/lib/opening/summons'
import type { Stop } from '@/lib/opening/table'
import type { Protection } from '@/lib/skills/utils/check'
import type { SlotKey } from '@/lib/types/skill'
import { Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { useOpeningStore } from '@/stores/opening'
import { glossaryTerm } from '@/utils/glossary'
import { interpolateParts, type TextPart } from '@/utils/interpolate'
import { openingText } from '@/utils/openingText'
import { appLabel } from '@/utils/skillLabels'
import { getSkillFile, getSkillLanguage } from '@/utils/skillLocale'

type Reaching = Extract<OpeningEvent, { spared: Spared[] }>
type Control = Extract<Reaching, { seconds: number | null }>

// What a step is about, when it holds several events: the first of these.
const ORDER: readonly OpeningEvent['kind'][] = [
  'pick',
  'move',
  'pull',
  'push',
  'swap',
  'summon',
  'hit',
  'stop',
  'hold',
  'silence',
  'ban',
  'range',
  'area',
  'seal',
  'protect',
  'energy',
]

interface Does {
  reached: string
  spared: string
}

const DOES: Readonly<Record<Exclude<Reaching['kind'], 'stop'>, Does>> = {
  pull: { reached: 'pulls', spared: 'cannot-move' },
  push: { reached: 'pushes', spared: 'cannot-move' },
  swap: { reached: 'swaps', spared: 'cannot-move' },
  hit: { reached: 'hits', spared: 'cannot-hurt' },
  hold: { reached: 'holds', spared: 'cannot-hold' },
  silence: { reached: 'silences', spared: 'cannot-silence' },
}

const STOPS: Readonly<Record<Stop, Does>> = {
  stun: { reached: 'stuns', spared: 'cannot-stun' },
  knockdown: { reached: 'knocks-down', spared: 'cannot-affect' },
  bewitch: { reached: 'bewitches', spared: 'cannot-affect' },
}

const doesOf = (event: Reaching): Does =>
  event.kind === 'stop' ? STOPS[event.type] : DOES[event.kind]

type LeftOut = Extract<OpeningNote, { kind: 'left-out' }>['reason']
const REASONS: Readonly<Record<Exclude<LeftOut, 'alone'>, string>> = {
  target: 'no-target',
  reach: 'out-of-reach',
  'no-reach': 'in-reach',
  'no-ultimate': 'ultimate-first',
  energy: 'low-energy',
  banned: 'banned',
  later: 'depends',
}

// The states the glossary names, each with the mechanic whose label stands in
// until the skill text has loaded.
const IN_GLOSSARY: Partial<Record<Protection, string>> = {
  invincible: 'invincibility',
  unaffected: 'unaffected',
  steadfast: 'steadfast',
}

const isSame = (a: readonly number[], b: readonly number[]): boolean =>
  a.length === b.length && a.every((unit) => b.includes(unit))

const isForOthers = (event: OpeningEvent, unit: number): boolean =>
  event.kind === 'protect' && event.units.some((other) => other !== unit)

interface StepWords {
  says: TextPart[]
  // The skill's name, then what else the step does.
  under: TextPart[]
}

export function useOpeningWords() {
  const i18n = useI18nStore()
  const gameData = useGameDataStore()
  const store = useOpeningStore()
  const { unitName, unitImage, heroImage } = useUnitLabels()

  const lang = computed(() => i18n.currentLocale)
  const text = (key: string, vars?: Record<string, string | number>): string =>
    openingText(key, lang.value, vars)

  const plain = (value: string | number): TextPart[] => [{ text: String(value) }]
  const say = (key: string, vars: Record<string, readonly TextPart[]> = {}): TextPart[] =>
    interpolateParts(text(key), vars)
  const lasting = (action: TextPart[], seconds: number | null): TextPart[] =>
    seconds === null ? action : say('for', { action, seconds: plain(time(seconds)) })

  const time = (seconds: number): string =>
    new Intl.NumberFormat(lang.value, { maximumFractionDigits: 2 }).format(seconds)

  const byNumber = computed(() => {
    const steps = store.opening?.steps ?? []
    // A unit that joins on the way is only on the boards after it.
    const units = [...(store.opening?.units ?? []), ...(steps[steps.length - 1]?.board ?? [])]
    return new Map(units.map((unit) => [unit.number, unit]))
  })
  const unitOf = (number: number): OpeningUnit => byNumber.value.get(number)!

  const nameOf = (id: number): string => {
    const summon = summonOf(id)
    return summon ? text(summon.name) : unitName(id)
  }
  const imageOf = (id: number): string => {
    const summon = summonOf(id)
    if (!summon) return unitImage(id)
    return summon.image ? gameData.getCharacterImage(summon.image) : heroImage(id)
  }

  const listed = (names: readonly TextPart[]): TextPart[] => {
    let at = 0
    return new Intl.ListFormat(lang.value, { type: 'conjunction' })
      .formatToParts(names.map(({ text: name }) => name))
      .map(({ type, value }) => (type === 'element' ? names[at++]! : { text: value }))
  }

  // Units of one name are named once.
  const nameParts = (numbers: readonly number[]): TextPart[] => {
    const units = new Map<string, { name: string; several?: string; team: Team; count: number }>()
    for (const { id, team } of numbers.map(unitOf)) {
      const several = summonOf(id)?.several
      const name = nameOf(id)
      const key = `${team}-${name}`
      const count = (units.get(key)?.count ?? 0) + 1
      units.set(key, { name, several, team, count })
    }
    return [...units.values()].map(({ name, several, team, count }) => ({
      text: several && count > 1 ? text(several) : name,
      team,
    }))
  }
  const names = (numbers: readonly number[]): TextPart[] => listed(nameParts(numbers))

  // The same, with a side named as one when all of it is there, as the unit
  // whose step it is sees it.
  const namesOn = (step: OpeningStep, numbers: readonly number[]): TextPart[] => {
    const whole = [Team.ALLY, Team.ENEMY].filter((team) => {
      const side = step.board.filter((unit) => unit.team === team && !unit.untouched)
      return side.length > 2 && side.every((unit) => numbers.includes(unit.number))
    })
    return listed([
      ...whole.map((team) => ({
        text: text(team === unitOf(step.unit).team ? 'all-allies' : 'all-enemies'),
        team,
      })),
      ...nameParts(numbers.filter((number) => !whole.includes(unitOf(number).team))),
    ])
  }

  const stateName = (type: Protection): string => {
    const mechanic = IN_GLOSSARY[type]
    if (!mechanic) return text(type)
    const pack = getSkillLanguage(lang.value)
    return pack
      ? glossaryTerm(pack.glossary, type, lang.value).name
      : appLabel(mechanic, lang.value)
  }

  const skillName = (unit: number, slot: SlotKey): string => {
    const hero = unitData(unitOf(unit).id)?.name
    return (hero && getSkillFile(lang.value, hero)?.[slot]?.n) || ''
  }

  const sparedLines = (key: string, spared: readonly Spared[]): TextPart[][] => {
    const byState = new Map<Protection, number[]>()
    for (const { unit, type } of spared) byState.set(type, [...(byState.get(type) ?? []), unit])
    return [...byState].map(([type, units]) =>
      say(key, { targets: names(units), state: plain(stateName(type)) }),
    )
  }

  // What the unit does, without naming it. `head` is what the step's sentence
  // has said before, which names the units that both reach.
  const action = (event: OpeningEvent, step: OpeningStep, head?: OpeningEvent): TextPart[] => {
    const self = step.unit
    const units = 'units' in event ? event.units : []
    const named =
      head && 'units' in head && units.length > 1 && isSame(units, head.units)
        ? say('them')
        : undefined
    const targets = named ?? namesOn(step, units)
    switch (event.kind) {
      case 'pick':
        return say('picks', { targets })
      case 'move':
        return event.beside === null
          ? say('moves-to-tile', { tile: plain(event.tile) })
          : say('moves-beside', { targets: names([event.beside]) })
      case 'summon':
        return say('summons', { targets: names(event.units) })
      case 'pull':
      case 'push':
      case 'hit':
        return say(doesOf(event).reached, { targets })
      case 'swap':
        return event.spared.length
          ? say('brings', {
              units: names(event.units),
              targets: names(event.spared.map(({ unit }) => unit)),
            })
          : say(doesOf(event).reached, { targets })
      case 'stop':
      case 'hold':
      case 'silence':
        return lasting(say(doesOf(event).reached, { targets }), event.seconds)
      case 'ban':
        return lasting(say('bans', { targets }), event.seconds)
      case 'range':
        if (event.amount > 0 && event.units.every((unit) => unit === self)) {
          return say('reaches-further')
        }
        return say(event.amount < 0 ? 'shortens' : 'lengthens', { targets })
      case 'area':
        return say('marks')
      case 'seal':
        return say('seals')
      case 'energy':
        return event.units.every((unit) => unit === self)
          ? say('gains', { amount: plain(event.amount) })
          : say('charges', { targets, amount: plain(event.amount) })
      case 'protect': {
        if (event.type === 'low-priority') return lasting(say('picked-last'), event.seconds)
        const state = plain(stateName(event.type))
        const alone = event.units.every((unit) => unit === self)
        const key = !head
          ? alone
            ? 'is'
            : 'makes'
          : alone
            ? 'becomes'
            : event.units.length > 1
              ? 'they-become'
              : 'it-becomes'
        const line = say(key, { state, targets: namesOn(step, units) })
        // After a line about somebody else, "becomes" alone would read as theirs.
        const named = head && alone && step.events.some((other) => isForOthers(other, self))
        return lasting(
          named ? say('does', { unit: names([self]), action: line }) : line,
          event.seconds,
        )
      }
    }
  }

  // An ally's stop, such as a box, which is told by what its unit cannot do and
  // never stands first.
  const boxOf = (step: OpeningStep): Control | undefined =>
    step.events.find(
      (event): event is Control =>
        event.kind === 'stop' &&
        event.units.some((unit) => unitOf(unit).team === unitOf(step.unit).team),
    )

  const alsoLines = (step: OpeningStep, head: OpeningEvent | undefined): TextPart[][] => {
    const box = boxOf(step)
    const line = (event: OpeningEvent): TextPart[] => {
      if (event === head || ('units' in event && !event.units.length)) return []
      if (box && event === box) {
        const targets = names(box.units)
        return head?.kind === 'protect' && head.seconds === box.seconds
          ? say('cannot-act-then', { targets })
          : lasting(say('cannot-act', { targets }), box.seconds)
      }
      if (box && event.kind === 'energy' && event.amount >= FULL_ENERGY) {
        return say('out-full')
      }
      // A pick says whom the skill hits.
      if (event.kind === 'hit' && head?.kind === 'pick' && isSame(event.units, head.units))
        return []
      return action(event, step, head)
    }
    const spared = (event: OpeningEvent): TextPart[][] =>
      'spared' in event && (event !== head || event.units.length)
        ? sparedLines(doesOf(event).spared, event.spared)
        : []
    return step.events.flatMap((event) => [line(event), ...spared(event)])
  }

  // A sentence of its own starts with a capital where the language has them.
  const capital = (line: TextPart[]): TextPart[] =>
    line.map((part, i) =>
      i || part.team !== undefined
        ? part
        : { ...part, text: part.text.charAt(0).toLocaleUpperCase(lang.value) + part.text.slice(1) },
    )

  const joined = (lines: readonly TextPart[][]): TextPart[] =>
    lines
      .filter((line) => line.length)
      .flatMap((line, i) => (i ? [{ text: ' · ' }, ...line] : line))

  const wordsOf = (step: OpeningStep): StepWords => {
    const box = boxOf(step)
    const [head] = step.events
      .filter((event) => event !== box)
      .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))
    const does =
      head && 'spared' in head && !head.units.length
        ? joined(sparedLines(doesOf(head).spared, head.spared))
        : head
          ? action(head, step)
          : []
    const skill = skillName(step.unit, step.slot)
    return {
      says: say('does', { unit: names([step.unit]), action: does }),
      under: joined([
        skill ? plain(skill) : [],
        ...sparedLines('passes-over', step.passedOver).map(capital),
        ...alsoLines(step, head).map(capital),
      ]),
    }
  }

  const whenOf = ({ when }: OpeningStep): string =>
    when === 'before'
      ? text('before')
      : when === 'turn'
        ? text('turns')
        : text('seconds', { seconds: time(when) })

  const noteOf = (note: OpeningNote): TextPart[] => {
    switch (note.kind) {
      case 'nothing':
      case 'unread':
        return say(note.kind, { units: names(note.units) })
      case 'waits':
        return say(note.for === 'enemy-ultimate' ? 'waits-ultimate' : 'waits-buffs', {
          unit: names([note.unit]),
        })
      case 'left-out': {
        const unit = names([note.unit])
        // Whoever could have been picked says more than that nobody can.
        if (note.passedOver.length) {
          return say('does', { unit, action: joined(sparedLines('passes-over', note.passedOver)) })
        }
        if (note.reason === 'alone') {
          const tiles = plain(note.within ?? 0)
          return say(note.within === 1 ? 'not-alone-one' : 'not-alone', { unit, tiles })
        }
        return say(REASONS[note.reason], { unit })
      }
      case 'pushed':
        return say('acts-after-push', { unit: names([note.unit]) })
      case 'cut-short':
        return say('cut-short', { unit: names([note.unit]), by: names([note.by]) })
    }
  }

  const steps = computed(() => (store.opening?.steps ?? []).map(wordsOf))
  const notes = computed(() => (store.opening?.notes ?? []).map(noteOf))

  return { steps, notes, text, whenOf, nameOf, imageOf, stateName, unitOf }
}
