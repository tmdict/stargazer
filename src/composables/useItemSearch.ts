/* The search's results beside the heroes: phantimals, artifacts and Honor
 * Duel's creatures, artifacts and equipment, each by its names and its text in
 * every language, as useSkillSearch finds the heroes. */

import { computed, watch, type ComputedRef, type Ref } from 'vue'

import { deepSearchMinLength, localesInPriority, matchRank } from '@/composables/useSkillSearch'
import { HONOR_DUEL_IN_PACK } from '@/lib/hd/pack'
import type { SkillKind } from '@/lib/skillKinds'
import { isAppLocale, SKILL_LOCALES, type AppLocale, type SkillLocale } from '@/lib/types/i18n'
import { itemTextParts } from '@/utils/itemText'
import {
  cleanSkillText,
  foldText,
  nameMinLength,
  renderSnippet,
  searchable,
  wordStartTest,
  type Snippet,
} from '@/utils/searchHighlight'
import { loadSkillItems, offeredSkillKinds, skillItems, type SkillItem } from '@/utils/skillItems'

export interface ItemHit {
  // Its skill's name, for an item with several skills.
  heading?: string
  // Absent where the text has one level.
  level?: number
  // The matched text as the data pack has it; a skill found by its name gives
  // its first level.
  text: string
  locale: SkillLocale
  snippet: Snippet
  // Whether the snippet is the skill's name.
  inHeading: boolean
}

export interface ItemResult {
  item: SkillItem
  // The language it matched in best, which its link opens.
  locale: SkillLocale
  // The name that matched, for an item found by its name.
  name?: Snippet
  hits: ItemHit[]
}

// One text of an item: a name, a skill's name or a level's description.
interface Entry {
  id: string
  loc: 'name' | 'heading' | 'text'
  part: number
  heading?: string
  level?: number
  raw: string
  text: string
  folded: string
}

const MAX_HITS = 3

const idOf = ({ kind, slug }: SkillItem): string => `${kind}/${slug}`

/** An item's skills by their first level, which the search shows for an item
 * found by its name alone. */
export const firstLevels = (item: SkillItem, lang: SkillLocale): Omit<ItemHit, 'snippet'>[] =>
  itemTextParts(item.text(lang)).map(({ heading, levels }) => ({
    heading,
    level: levels.length > 1 ? 1 : undefined,
    text: levels[0]?.description ?? '',
    locale: lang,
    inHeading: false,
  }))

/** Its name as the game text has it, and as the site does. */
const namesIn = (item: SkillItem, lang: SkillLocale): string[] =>
  [...new Set([item.text(lang)?.name, isAppLocale(lang) && item.name(lang)])].filter(
    (name): name is string => !!name,
  )

/** The items with a name the query starts a word of, in every language at hand. */
export function matchItemNames<T extends SkillItem>(query: string, items: readonly T[]): T[] {
  if (query.length < nameMinLength(query)) return []
  const startsWord = wordStartTest(query)
  return items.filter((item) =>
    SKILL_LOCALES.some(({ code }) => namesIn(item, code).some(startsWord)),
  )
}

function itemEntries(item: SkillItem, lang: SkillLocale): Entry[] {
  const id = idOf(item)
  const text = item.text(lang)
  return [
    ...namesIn(item, lang).map((name): Entry => ({
      id,
      loc: 'name',
      part: 0,
      raw: name,
      ...searchable(name),
    })),
    ...itemTextParts(text).flatMap(({ heading, levels }, part): Entry[] => [
      ...(heading
        ? [
            {
              id,
              loc: 'heading' as const,
              part,
              heading,
              level: levels.length > 1 ? 1 : undefined,
              raw: levels[0]?.description ?? '',
              ...searchable(cleanSkillText(heading)),
            },
          ]
        : []),
      ...levels.map(({ level, description }) => ({
        id,
        loc: 'text' as const,
        part,
        heading,
        level: levels.length > 1 ? level : undefined,
        raw: description,
        ...searchable(cleanSkillText(description)),
      })),
    ]),
  ]
}

// A kind's texts in a language, kept once that language has arrived. Until then
// an item still has its name in the site's languages.
const indexCache = new Map<string, Entry[]>()
function indexOf(kind: SkillKind, items: readonly SkillItem[], lang: SkillLocale): Entry[] {
  const key = `${kind}:${lang}`
  const cached = indexCache.get(key)
  if (cached) return cached
  const entries = items.flatMap((item) => itemEntries(item, lang))
  if (items.some((item) => item.text(lang))) indexCache.set(key, entries)
  return entries
}

// useSkillSearch asks for the languages themselves. Honor Duel's items and
// their text come with a search that shows them.
let duelKicked = false
function warmDuelText(): void {
  if (duelKicked || !HONOR_DUEL_IN_PACK) return
  duelKicked = true
  for (const { code } of SKILL_LOCALES) {
    loadSkillItems('hd-units', code).catch(() => {
      duelKicked = false
    })
  }
}

/** The items found by name first, then those found in their text; within each,
 * a match in the reader's own languages first and then the order of the Skills
 * pages. A name is matched at the start of one of its words, from two letters or
 * one character of Chinese, Japanese or Korean, so that a hero's name half typed
 * does not bring them up. Nothing while `enabled` is off. */
export function useItemSearch(
  query: Ref<string>,
  appLang: Ref<AppLocale>,
  textLang: Ref<SkillLocale>,
  enabled: Ref<boolean>,
): ComputedRef<ItemResult[]> {
  watch([query, enabled], ([q, on]) => {
    if (on && q.trim()) warmDuelText()
  })

  return computed(() => {
    const q = query.value.trim()
    if (!enabled.value || q.length < nameMinLength(q)) return []
    const wanted = foldText(q)
    const startsWord = wordStartTest(q)
    const inTexts = q.length >= deepSearchMinLength(q)

    const found = new Map<string, ItemResult & { rank: number }>()
    const kinds = offeredSkillKinds().map(({ key }) => ({ key, items: skillItems(key) }))
    const byId = new Map(kinds.flatMap(({ items }) => items.map((item) => [idOf(item), item])))
    const seen = new Set<string>()
    for (const locale of localesInPriority(textLang.value, appLang.value)) {
      for (const { key, items } of kinds) {
        for (const entry of indexOf(key, items, locale)) {
          const isName = entry.loc === 'name'
          if (!isName && !inTexts) continue
          if (!entry.folded.includes(wanted) || (isName && !startsWord(entry.text))) continue
          const snippet = renderSnippet(entry.text, q)
          const item = byId.get(entry.id)
          if (!snippet || !item) continue

          const rank = matchRank(locale, startsWord(entry.text), textLang.value, appLang.value)
          const result = found.get(entry.id) ?? { item, locale, hits: [], rank }
          result.rank = Math.min(result.rank, rank)
          found.set(entry.id, result)
          if (isName) {
            // Its text may have matched in a language read before this one.
            if (!result.name) Object.assign(result, { name: snippet, locale })
            continue
          }
          // One hit for a skill, in the first language and at the first level
          // that has it.
          const skill = `${entry.id}:${entry.part}`
          if (seen.has(skill) || result.hits.length === MAX_HITS) continue
          seen.add(skill)
          result.hits.push({
            heading: entry.heading,
            level: entry.level,
            text: entry.raw,
            locale,
            snippet,
            inHeading: entry.loc === 'heading',
          })
        }
      }
    }

    const order = new Map([...byId.keys()].map((id, at) => [id, at]))
    return [...found.values()].sort(
      (a, b) =>
        Number(!!b.name) - Number(!!a.name) ||
        a.rank - b.rank ||
        order.get(idOf(a.item))! - order.get(idOf(b.item))!,
    )
  })
}
