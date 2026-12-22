/* The roster import's plan: the cards of every roster screenshot, each with the
 * reviewer's correction beside it, merged into one roster with an entry per
 * hero, what the review asks about first, and what holds back Save. A roster
 * holds a hero once, so the hero is the key: the Hands of Resonance and the grid
 * are one pool, and the same card seen in two screenshots is one entry. The
 * plan is worked out again from the readings and corrections on every change,
 * so the screenshots give the same plan whichever is read first. */

import { ATTR_PARAGON, ATTR_REFINEMENT, type AttrRecord } from './characters/attributes'
import {
  allowedLevels,
  hasWeapon,
  UPGRADE_KINDS,
  type UpgradeKind,
} from './characters/upgradeLevels'
import {
  doubtfulLevels,
  PART_STATE,
  REVIEW_PARTS,
  reviewedCard,
  type CellOverride,
  type ReviewedCard,
  type ReviewPart,
  type SaidLevel,
  type SaidLevels,
} from './import/review'
import type { RosterReading, Slot } from './import/screens/roster/types'

/* A slot's key: h1 to h5 for the Hands of Resonance, row.col down the grid. */
export const slotKey = (slot: Slot): string =>
  slot.hands ? `h${slot.col + 1}` : `${slot.row + 1}.${slot.col + 1}`

export interface RosterShotInput {
  id: string
  reading: RosterReading
  // By slot key.
  overrides: Readonly<Record<string, CellOverride>>
}

// What an entry asks about: a repeat with an unsure card, usually a misreading;
// cards that disagree on the hero's levels; the hero on two cards of one
// screenshot. The last two hold back Save.
export type EntryIssue = 'repeat' | 'levels' | 'twice'

export interface RosterEntry {
  characterId: number
  cards: ReviewedCard[]
  // The hero's levels; null while its cards disagree.
  paragon: number | null
  refinement: number | null
  issues: EntryIssue[]
  // Shown first: an issue, or a card left to check.
  check: boolean
}

export interface RosterImportPlan {
  // The heroes to check first, then the rest, each in hero id order.
  entries: RosterEntry[]
  // The heroes the review confirms as read in one go: a card left to check and
  // no issue (an issue is the reviewer's to settle).
  confirmable: RosterEntry[]
  // Cards no hero is taken for yet.
  unnamed: ReviewedCard[]
  // What Save writes: each hero's levels, defaults left out.
  heroes: Record<string, AttrRecord>
  blocked: boolean
}

const BLOCKING: readonly EntryIssue[] = ['levels', 'twice']

// What the review asks about one screenshot: its heroes shown first and its
// cards no hero is taken for.
export const shotToCheck = (plan: RosterImportPlan, shotId: string): number =>
  plan.entries.filter((e) => e.check && e.cards.some((c) => c.shotId === shotId)).length +
  plan.unnamed.filter((c) => c.shotId === shotId).length

// Heroes that ask the same about their levels, as the review asks them at once.
export interface LevelQuestion {
  key: string
  parts: UpgradeKind[]
  entries: RosterEntry[]
}

/* The one question two or more of `entries` make when they ask only about their
 * levels and ask the same. A hero with an issue or whose hero is in doubt, one that
 * asks nothing, and one that alone asks what it asks are in no question. */
export const levelQuestions = (entries: readonly RosterEntry[]): LevelQuestion[] => {
  const questions = new Map<string, LevelQuestion>()
  for (const entry of entries) {
    const asks = (part: ReviewPart): boolean => entry.cards.some((c) => c.doubtful.includes(part))
    if (entry.issues.length || asks('hero')) continue
    const parts = UPGRADE_KINDS.filter(asks)
    if (!parts.length) continue
    const key = parts.map((part) => `${part}:${entry.cards[0]![part]}`).join(' ')
    const question = questions.get(key) ?? { key, parts, entries: [] }
    question.entries.push(entry)
    questions.set(key, question)
  }
  return [...questions.values()].filter((q) => q.entries.length > 1)
}

const cardsOf = (shot: RosterShotInput): ReviewedCard[] =>
  shot.reading.slots.flatMap((slot) => {
    if (!slot.cell || !slot.frame) return []
    const key = slotKey(slot)
    const override = shot.overrides[key] ?? {}
    // Removed in review.
    if (override.characterId === null) return []
    return [reviewedCard(shot.id, key, slot.cell, override)]
  })

// What a hero's cards say surely of one level. A card whose hero is in doubt says
// nothing, and one at a tier with no EX weapon nothing of the stars.
const saidSurely = (cards: readonly ReviewedCard[], kind: UpgradeKind): SaidLevel[] =>
  cards
    .filter((c) => !c.doubtful.includes('hero') && c.said[kind].sure)
    .filter((c) => kind === 'paragon' || hasWeapon(c.said.paragon.level))
    .map((c) => c.said[kind])

const disagree = (cards: readonly ReviewedCard[]): boolean =>
  UPGRADE_KINDS.some((kind) => new Set(saidSurely(cards, kind).map((l) => l.level)).size > 1)

/* A hero's cards with each level in doubt taken from its other cards, where they are
 * sure of it. Cards sure of different levels settle nothing and stay as read, for the
 * review to show what each one says. A paragon of one card and a refinement of
 * another can make a pair the game does not allow, which asks both. */
const settleLevels = (cards: ReviewedCard[]): ReviewedCard[] => {
  if (disagree(cards)) return cards
  const agreed = (kind: UpgradeKind): SaidLevel | undefined => {
    const sure = saidSurely(cards, kind)
    return sure.find((l) => l.answered) ?? sure[0]
  }
  const [paragon, refinement] = [agreed('paragon'), agreed('refinement')]
  return cards.map((card) => {
    const said: SaidLevels = {
      paragon: card.said.paragon.sure ? card.said.paragon : (paragon ?? card.said.paragon),
      refinement: card.said.refinement.sure
        ? card.said.refinement
        : (refinement ?? card.said.refinement),
    }
    const doubtful: ReviewPart[] = [
      ...card.doubtful.filter((part) => part === 'hero'),
      ...doubtfulLevels(said),
    ]
    const answered = card.asked.filter((part) => !card.doubtful.includes(part))
    return {
      ...card,
      ...allowedLevels({ paragon: said.paragon.level, refinement: said.refinement.level }),
      said,
      doubtful,
      asked: REVIEW_PARTS.filter((part) => doubtful.includes(part) || answered.includes(part)),
      state: doubtful.length ? PART_STATE[doubtful[0]!] : 'sure',
    }
  })
}

const only = (values: number[]): number | null => (new Set(values).size === 1 ? values[0]! : null)

export function buildRosterImportPlan(shots: readonly RosterShotInput[]): RosterImportPlan {
  const byHero = new Map<number, ReviewedCard[]>()
  const unnamed: ReviewedCard[] = []
  for (const shot of shots) {
    for (const card of cardsOf(shot)) {
      if (card.characterId === null) unnamed.push(card)
      else byHero.set(card.characterId, [...(byHero.get(card.characterId) ?? []), card])
    }
  }
  const entries = [...byHero].map(([characterId, seen]): RosterEntry => {
    const cards = seen.length > 1 ? settleLevels(seen) : seen
    const paragon = only(cards.map((c) => c.paragon))
    const refinement = only(cards.map((c) => c.refinement))
    const issues: EntryIssue[] = []
    if (cards.length > 1 && cards.some((c) => c.state === 'review')) issues.push('repeat')
    if (paragon === null || refinement === null || disagree(cards)) issues.push('levels')
    if (new Set(cards.map((c) => c.shotId)).size < cards.length) issues.push('twice')
    return {
      characterId,
      cards,
      paragon,
      refinement,
      issues,
      check: issues.length > 0 || cards.some((c) => c.state !== 'sure'),
    }
  })
  entries.sort((a, b) => Number(b.check) - Number(a.check) || a.characterId - b.characterId)
  const heroes: Record<string, AttrRecord> = {}
  for (const { characterId, paragon, refinement } of entries) {
    if (paragon === null || refinement === null) continue
    const levels: AttrRecord = {}
    if (paragon) levels[ATTR_PARAGON] = paragon
    if (refinement) levels[ATTR_REFINEMENT] = refinement
    heroes[characterId] = levels
  }
  return {
    entries,
    confirmable: entries.filter((e) => e.check && e.issues.length === 0),
    unnamed,
    heroes,
    blocked: entries.some((e) => e.issues.some((issue) => BLOCKING.includes(issue))),
  }
}
