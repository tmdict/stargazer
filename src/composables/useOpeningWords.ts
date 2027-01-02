/* The Opening list's steps in words: what a step says, the line under it, and
 * the lines under the list. A name is a part of its own, in its side's colour. */

import { computed } from 'vue'

import { useUnitLabels } from '@/composables/useUnitLabels'
import { unitData } from '@/lib/characters/unitData'
import {
  type Hindrance,
  type OpeningEvent,
  type OpeningNote,
  type OpeningStep,
  type OpeningUnit,
  type Spared,
} from '@/lib/opening/engine'
import { summonOf } from '@/lib/opening/summons'
import { skillPath } from '@/lib/skillPath'
import type { Protection } from '@/lib/skills/utils/check'
import type { SlotKey } from '@/lib/types/skill'
import { Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { useOpeningStore } from '@/stores/opening'
import { glossaryTerm } from '@/utils/glossary'
import { interpolateParts, type TextPart } from '@/utils/interpolate'
import { openingText } from '@/utils/openingText'
import { appLabel, slotLabel, textGap } from '@/utils/skillLabels'
import { getSkillLanguage } from '@/utils/skillLocale'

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

// The mechanics whose names the site has already.
const MECHANIC = {
  move: 'reposition',
  pull: 'displacement',
  push: 'knockback',
  summon: 'summon',
  hold: 'immobilize',
  silence: 'silence',
  ban: 'ult-denial',
} as const

// The states the glossary names, each with the mechanic whose label stands in
// until the skill text has loaded.
const IN_GLOSSARY: Partial<Record<Protection, string>> = {
  invincible: 'invincibility',
  unaffected: 'unaffected',
  steadfast: 'steadfast',
}

type LeftOut = Extract<OpeningNote, { kind: 'left-out' }>['reason']
const REASONS: Readonly<Record<Exclude<LeftOut, 'banned'>, string>> = {
  target: 'no-target',
  reach: 'out-of-reach',
  'no-reach': 'in-reach',
  'no-ultimate': 'ultimate-first',
  energy: 'low-energy',
  alone: 'not-alone',
  later: 'depends',
}

const isSame = (a: readonly number[], b: readonly number[]): boolean =>
  a.length === b.length && a.every((unit) => b.includes(unit))

interface StepWords {
  says: TextPart[]
  // The skill, then what else the step does.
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

  const plain = (value: string): TextPart[] => [{ text: value }]
  const say = (key: string, vars: Record<string, readonly TextPart[]>): TextPart[] =>
    interpolateParts(text(key), vars)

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
    if (type === 'low-priority') return appLabel(type, lang.value)
    const mechanic = IN_GLOSSARY[type]
    if (!mechanic) return text(type)
    const pack = getSkillLanguage(lang.value)
    return pack
      ? glossaryTerm(pack.glossary, type, lang.value).name
      : appLabel(mechanic, lang.value)
  }

  // An ally's stop, such as a box, which is told by what its unit cannot do.
  const isBox = (event: OpeningEvent, step: OpeningStep): boolean =>
    event.kind === 'stop' &&
    event.units.some((unit) => unitOf(unit).team === unitOf(step.unit).team)

  const hindranceName = (hindrance: Hindrance): string => {
    if (hindrance.kind !== 'stop') return appLabel(MECHANIC[hindrance.kind], lang.value)
    return hindrance.box ? text('cannot-act') : appLabel(hindrance.type, lang.value)
  }

  const effectName = (event: OpeningEvent, step: OpeningStep): string => {
    switch (event.kind) {
      case 'protect':
        return stateName(event.type)
      case 'energy':
        return text('energy', { amount: event.amount })
      case 'stop':
        return hindranceName({ kind: 'stop', type: event.type, box: isBox(event, step) })
      case 'range':
        return appLabel(event.amount < 0 ? 'range-down' : 'range-up', lang.value)
      case 'pick':
      case 'swap':
      case 'hit':
      case 'area':
      case 'seal':
        return text(event.kind)
      default:
        return appLabel(MECHANIC[event.kind], lang.value)
    }
  }

  const comma = computed(() => (textGap(lang.value) ? ', ' : '、'))

  const onto = (what: readonly TextPart[], targets: TextPart[]): TextPart[] =>
    targets.length ? [...what, { text: what.length ? ' → ' : '→ ' }, ...targets] : [...what]

  const isOwn = (event: OpeningEvent, step: OpeningStep): boolean =>
    !event.slot || event.slot === step.slot

  // The levels of its own skill at which the step does anything.
  const levelsOf = (step: OpeningStep): number[] => {
    const own = step.events.filter((event) => isOwn(event, step))
    return own.length ? [...new Set(own.map(({ level = 1 }) => level))] : [1]
  }

  // A skill by its place and the first of its levels, which opens it with the
  // levels marked.
  const skillOf = (unit: number, slot: SlotKey, levels: readonly number[]): TextPart => {
    const level = Math.min(...levels)
    const slug = unitData(unitOf(unit).id)?.name
    const name = slotLabel(slot, lang.value)
    const label = level > 1 ? `${name} LV ${level}` : name
    if (!slug) return { text: label }
    return {
      text: label,
      to: `${skillPath(i18n.effectiveSkillLocale, slug)}#${slot}`,
      inspect: { kind: 'hero', slug, linked: { slot, levels } },
    }
  }

  // An effect names its skill and level where those are not the step's own.
  const effectOf = (event: OpeningEvent, step: OpeningStep): TextPart[] => {
    const name = plain(effectName(event, step))
    const { slot = step.slot, level = 1 } = event
    if (!isOwn(event, step)) {
      return say('with-state', { name, state: [skillOf(step.unit, slot, [level])] })
    }
    return level > Math.min(...levelsOf(step))
      ? say('with-state', { name, state: plain(`LV ${level}`) })
      : name
  }

  const sparedLines = (what: readonly TextPart[], spared: readonly Spared[]): TextPart[][] => {
    const byState = new Map<Protection, number[]>()
    for (const { unit, type } of spared) byState.set(type, [...(byState.get(type) ?? []), unit])
    return [...byState].map(([type, units]) =>
      onto(what, say('with-state', { name: names(units), state: plain(stateName(type)) })),
    )
  }

  // Whom an event reaches, with nobody where that is the unit itself.
  const reachedBy = (event: OpeningEvent, step: OpeningStep): readonly number[] => {
    const units =
      'units' in event ? event.units : event.kind === 'move' && event.beside ? [event.beside] : []
    return units.every((unit) => unit === step.unit) ? [] : units
  }

  // What the step does, a line for each group of units it reaches. A pick is
  // told by the arrow alone.
  const linesOf = (step: OpeningStep): TextPart[][] => {
    const first = (event: OpeningEvent): number =>
      isBox(event, step) ? ORDER.length : ORDER.indexOf(event.kind)
    const groups: { units: readonly number[]; effects: TextPart[][] }[] = []
    const blocked: TextPart[][] = []
    for (const event of [...step.events].sort((a, b) => first(a) - first(b))) {
      const what = event.kind === 'pick' ? [] : [effectOf(event, step)]
      const units = reachedBy(event, step)
      if ('spared' in event) {
        blocked.push(
          ...sparedLines(say('blocked', { effect: effectOf(event, step) }), event.spared),
        )
        if (!event.units.length) continue
      }
      const group = groups.find((other) => isSame(other.units, units))
      if (group) group.effects.push(...what)
      else groups.push({ units, effects: what })
    }
    return [
      ...groups.map(({ units, effects }) =>
        onto(
          effects.flatMap((effect, i) => (i ? [{ text: comma.value }, ...effect] : effect)),
          namesOn(step, units),
        ),
      ),
      ...blocked,
    ].filter((line) => line.length)
  }

  const joined = (lines: readonly TextPart[][]): TextPart[] =>
    lines.flatMap((line, i) => (i ? [{ text: ' · ' }, ...line] : line))

  const wordsOf = (step: OpeningStep): StepWords => {
    // Nothing but a pick of itself leaves no line.
    const [main = onto([], names([step.unit])), ...rest] = linesOf(step)
    const unit = names([step.unit])
    return {
      // The arrow of a pick follows the name.
      says: main[0]?.text.startsWith('→')
        ? [...unit, { text: ' ' }, ...main]
        : say('line', { name: unit, what: main }),
      under: joined([
        [skillOf(step.unit, step.slot, levelsOf(step))],
        ...sparedLines(plain(text('skipped')), step.passedOver),
        ...rest,
      ]),
    }
  }

  const whenOf = ({ when }: OpeningStep): string =>
    text(when === 'before' ? 'before' : when === 'turn' ? 'turns' : 'after')

  // What a note says, and of whom.
  const noteOf = (note: OpeningNote): { what: string; units: number[] } => {
    switch (note.kind) {
      case 'nothing':
      case 'missed':
      case 'unread':
        return { what: text(note.kind), units: note.units }
      case 'waits':
        return {
          what: text(note.for === 'enemy-ultimate' ? 'waits-ultimate' : 'waits-buffs'),
          units: [note.unit],
        }
      case 'left-out':
        return {
          what:
            note.reason === 'banned'
              ? appLabel(MECHANIC.ban, lang.value)
              : text(REASONS[note.reason]),
          units: [note.unit],
        }
      case 'pushed':
        return { what: text('acts-after-push'), units: [note.unit] }
      case 'tied':
      case 'cut-short':
        return { what: text(note.kind), units: [note.unit] }
    }
  }

  const steps = computed(() => (store.opening?.steps ?? []).map(wordsOf))

  // The statuses to name on each unit: at Start all it gets during the opening, at
  // a step only those the step gives, is blocked by or passes a unit over for.
  const statuses = computed(() => {
    const found = new Map<number, Set<string>>()
    const add = (unit: number, name: string): void => {
      found.set(unit, (found.get(unit) ?? new Set()).add(name))
    }
    const { step } = store
    if (!step) {
      for (const { number, protections, hindrances } of (store.opening?.steps ?? []).flatMap(
        ({ board }) => board,
      )) {
        for (const { type } of protections) add(number, stateName(type))
        for (const hindrance of hindrances) add(number, hindranceName(hindrance))
      }
      return found
    }
    for (const event of step.events) {
      switch (event.kind) {
        case 'protect':
        case 'stop':
        case 'hold':
        case 'silence':
        case 'ban':
          for (const unit of event.units) add(unit, effectName(event, step))
      }
    }
    const spared = step.events.flatMap((event) => ('spared' in event ? event.spared : []))
    for (const { unit, type } of [...spared, ...step.passedOver]) add(unit, stateName(type))
    return found
  })

  // A line for each thing said, with everyone it is said of.
  const notes = computed(() => {
    const said = new Map<string, number[]>()
    const lines: TextPart[][] = []
    for (const note of store.opening?.notes ?? []) {
      // Whoever could have been picked says more than that nobody can.
      if (note.kind === 'left-out' && note.passedOver.length) {
        const what = joined(sparedLines(plain(text('skipped')), note.passedOver))
        lines.push(say('line', { name: names([note.unit]), what }))
        continue
      }
      const { what, units } = noteOf(note)
      said.set(what, [...(said.get(what) ?? []), ...units])
    }
    return [
      ...[...said].map(([what, units]) => say('line', { name: plain(what), what: names(units) })),
      ...lines,
    ]
  })

  return {
    steps,
    statuses,
    notes,
    text,
    whenOf,
    nameOf,
    imageOf,
    stateName,
    hindranceName,
    unitOf,
  }
}
