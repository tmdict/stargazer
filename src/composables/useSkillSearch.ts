import { computed, ref, watch, type ComputedRef, type Ref } from 'vue'

import { getCharmForHero } from '@/lib/dataLoader'
import { isAppLocale, SKILL_LOCALES, type AppLocale, type SkillLocale } from '@/lib/types/i18n'
import { SLOT_ORDER, type SlotKey } from '@/lib/types/skill'
import { loadCharacterLocales, loadCreatureLocales } from '@/utils/localeLoader'
import {
  cleanSkillText,
  DENSE_SCRIPT_RE,
  foldText,
  renderSnippet,
  searchable,
  wordStartTest,
  type Snippet,
} from '@/utils/searchHighlight'
import { curatedHeroName, heroDisplayName } from '@/utils/skillLabels'
import {
  getSkillCharms,
  getSkillLocaleDict,
  hasSkillLocale,
  loadSkillLocale,
} from '@/utils/skillLocale'

export interface SearchHit {
  loc: 'name' | 'skill-name' | 'description' | 'charm'
  slot?: SlotKey // absent for name and charm hits
  level?: number
  tier?: number // EX refinement tier with a slot; charm tier (1-4) for charm hits
  /** Language this hit's text matched in. Per-slot dedup spans the locale
   * loop, so later hits can come from a different language than the hero's
   * first; links, lang attributes, and text lookups must use this. */
  locale: SkillLocale
  snippet: Snippet
}

export interface SearchResult {
  slug: string
  /** Priority-ordered; each hit links to its own matched language. */
  hits: SearchHit[]
}

interface NameEntry {
  slug: string
  text: string
  folded: string
}
interface DeepEntry {
  slug: string
  loc: 'skill-name' | 'description' | 'charm'
  slot?: SlotKey // absent for charm entries
  level?: number
  tier?: number
  text: string
  folded: string
}

// Per-language index, built lazily on first query over whatever corpora are
// warm; languages join as their chunks arrive. ~2.5k entries per language,
// trivial to build.
const indexCache = new Map<SkillLocale, { names: NameEntry[]; deep: DeepEntry[] }>()

// A site language's curated names are always loaded, unlike its skill text,
// so a name matches before any corpus has arrived. zh also carries community
// nicknames ("阿尔萨 (滚滚)") that players actually type.
const curatedCache = new Map<AppLocale, NameEntry[]>()
function curatedNames(lang: AppLocale): NameEntry[] {
  let names = curatedCache.get(lang)
  if (!names) {
    names = Object.entries(loadCharacterLocales())
      // A name file still missing this language must not break every search.
      .filter(([, name]) => name[lang])
      .map(([slug, name]) => ({ slug, ...searchable(name[lang]) }))
    curatedCache.set(lang, names)
  }
  return names
}

// Bumped when a chunk lands so an open query re-runs over the new corpus.
const indexVersion = ref(0)

// Kicked on the first non-empty query: stream in every missing locale in the
// background. Failures are soft (results just lack that language), but they
// release the latch so a later query asks for the missing chunks again.
let warmKicked = false
function warmAllLocales(): void {
  if (warmKicked) return
  warmKicked = true
  for (const { code } of SKILL_LOCALES) {
    if (getSkillLocaleDict(code)) continue
    loadSkillLocale(code)
      .then(() => {
        indexVersion.value++
      })
      .catch(() => {
        warmKicked = false
      })
  }
}

function buildIndex(lang: SkillLocale, dict: NonNullable<ReturnType<typeof getSkillLocaleDict>>) {
  const names: NameEntry[] = []
  const deep: DeepEntry[] = []

  for (const slug of Object.keys(dict)) {
    const locale = dict[slug]
    names.push({ slug, ...searchable(heroDisplayName(slug, lang)) })

    for (const slot of SLOT_ORDER) {
      const slotData = locale[slot]
      if (!slotData) continue
      if (slotData.n) {
        deep.push({ slug, loc: 'skill-name', slot, ...searchable(cleanSkillText(slotData.n)) })
      }
      slotData.d.forEach((rawDesc, i) => {
        deep.push({
          slug,
          loc: 'description',
          slot,
          level: i + 1,
          ...searchable(cleanSkillText(rawDesc)),
        })
      })
      // EX refinement tiers: indexed so queries like "Rivalry Mode" or
      // "DEF Penetration" surface relevant heroes. `tier` (not level) marks
      // these as Refine rows so the result label reads "Refine 2" not "LV 2".
      for (const r of slotData.r ?? []) {
        deep.push({
          slug,
          loc: 'description',
          slot,
          tier: r.t,
          ...searchable(cleanSkillText(r.d)),
        })
      }
    }

    // Charm tier text is charm-keyed and shared across heroes; indexing it per
    // hero lets any sharer surface on a match. Anchored by loc, not slot.
    const charm = getCharmForHero(slug)
    const charmTexts = charm ? getSkillCharms(lang)?.charms[charm.id] : undefined
    charmTexts?.forEach((text, i) => {
      deep.push({ slug, loc: 'charm', tier: i + 1, ...searchable(cleanSkillText(text)) })
    })
  }

  return { names, deep }
}

/** Null until the language's corpus is warm; never triggers a load itself. */
function getIndex(lang: SkillLocale) {
  const cached = indexCache.get(lang)
  if (cached) return cached
  const dict = getSkillLocaleDict(lang)
  if (!dict) return null
  const built = buildIndex(lang, dict)
  indexCache.set(lang, built)
  return built
}

/** A language's names: the game's once its corpus is warm, then a site
 * language's curated ones. The game's come first so a match on either
 * snippets the official name. */
function nameEntries(lang: SkillLocale): NameEntry[] {
  return [...(getIndex(lang)?.names ?? []), ...(isAppLocale(lang) ? curatedNames(lang) : [])]
}

/** Every language, priority first: the active text locale wins snippet dedup,
 * then the app locale, then the rest in table order. */
export function localesInPriority(textLang: SkillLocale, appLang: AppLocale): SkillLocale[] {
  const priority: SkillLocale[] = [textLang]
  if (!priority.includes(appLang)) priority.push(appLang)
  for (const { code } of SKILL_LOCALES) {
    if (!priority.includes(code)) priority.push(code)
  }
  return priority
}

/** How well a match suits the reader, lower being better: the reading language
 * before the site's before the rest, and within a language the start of a word
 * before the middle of one. Another language's word that happens to hold the
 * query's letters would otherwise outrank what the reader is looking for. */
export const matchRank = (
  locale: SkillLocale,
  startsWord: boolean,
  textLang: SkillLocale,
  appLang: AppLocale,
): number => {
  const tier = locale === textLang ? 0 : locale === appLang ? 1 : 2
  return tier * 2 + (startsWord ? 0 : 1)
}

/** Slugs whose name matches the query in any language, for the searches that
 * go by name alone, such as the hero pickers. It also finds what has no skill
 * page and the skill search leaves out: a hero with no skill text yet, and
 * Honor Duel's creatures by their site-language names.
 * Matches whatever is warm; never triggers corpus loads. */
export function matchCharacterNames(query: string): Set<string> {
  const wanted = foldText(query)
  const slugs = new Set<string>()
  for (const { code } of SKILL_LOCALES) {
    for (const e of nameEntries(code)) {
      if (e.folded.includes(wanted)) slugs.add(e.slug)
    }
  }
  for (const [slug, names] of Object.entries(loadCreatureLocales())) {
    if (Object.values(names).some((name) => foldText(name).includes(wanted))) slugs.add(slug)
  }
  return slugs
}

/** CJK characters pack meaning densely, so two are already a specific query;
 * Latin needs three to avoid flooding on fragments. Covers Han, kana, and
 * Hangul so 召唤, かばう, and 소환 all clear the bar at two characters. The
 * overlay reads this too (its short-query hint must match reality). */
export function deepSearchMinLength(query: string): number {
  return DENSE_SCRIPT_RE.test(query) ? 2 : 3
}

/** Empty query → `null`. ≥1 char → name match. ≥`deepSearchMinLength` chars →
 * +skill names & descriptions. Matches every warm locale so a hero surfaces
 * regardless of language; the first query streams the missing corpora in and
 * results refine live as they land. Hits per hero capped at 3; name-matched
 * heroes rank above text-only matches, then a match in the reader's own
 * languages at the start of a word, then by hit count. */
export function useSkillSearch(
  query: Ref<string>,
  appLang: Ref<AppLocale>,
  textLang: Ref<SkillLocale>,
): ComputedRef<SearchResult[] | null> {
  watch(query, (q) => {
    if (q.trim()) warmAllLocales()
  })

  return computed(() => {
    const q = query.value.trim()
    if (!q) return null

    // Re-run as background chunks arrive.
    void indexVersion.value

    const wanted = foldText(q)
    const startsWord = wordStartTest(q)

    // A hero's best match over every entry, kept hits or not.
    const bestRank = new Map<string, number>()
    const rankMatch = (slug: string, text: string, locale: SkillLocale) => {
      const rank = matchRank(locale, startsWord(text), textLang.value, appLang.value)
      if (rank < (bestRank.get(slug) ?? Infinity)) bestRank.set(slug, rank)
    }

    const perSlug = new Map<string, SearchHit[]>()
    // At most one hit per (slug, slot); charm hits dedupe under one pseudo-slot
    // so a hero surfaces once per charm, not once per matching tier. Entries
    // are pushed in slot+level order, so the first survivor is the lowest.
    const seenSlots = new Map<string, Set<SlotKey | 'charm'>>()
    // One name hit per hero, even when the name matches in several locales.
    const namedSlugs = new Set<string>()
    const pushHit = (slug: string, hit: Omit<SearchHit, 'locale'>, locale: SkillLocale) => {
      const dedupKey = hit.slot ?? (hit.loc === 'charm' ? 'charm' : undefined)
      if (dedupKey) {
        const seen = seenSlots.get(slug) ?? new Set<SlotKey | 'charm'>()
        if (seen.has(dedupKey)) return
        seen.add(dedupKey)
        seenSlots.set(slug, seen)
      }
      const list = perSlug.get(slug) ?? []
      if (list.length < 3) list.push({ ...hit, locale })
      perSlug.set(slug, list)
    }

    const locales = localesInPriority(textLang.value, appLang.value)

    for (const locale of locales) {
      for (const e of nameEntries(locale)) {
        // A result opens the hero's skill page, which needs skill text.
        if (!e.folded.includes(wanted) || !hasSkillLocale(e.slug)) continue
        rankMatch(e.slug, e.text, locale)
        if (namedSlugs.has(e.slug)) continue
        const s = renderSnippet(e.text, q)
        if (!s) continue
        namedSlugs.add(e.slug)
        pushHit(e.slug, { loc: 'name', snippet: s }, locale)
      }
    }

    if (q.length >= deepSearchMinLength(q)) {
      for (const locale of locales) {
        for (const e of getIndex(locale)?.deep ?? []) {
          if (!e.folded.includes(wanted)) continue
          rankMatch(e.slug, e.text, locale)
          const s = renderSnippet(e.text, q)
          if (!s) continue
          pushHit(
            e.slug,
            {
              loc: e.loc,
              slot: e.slot,
              level: e.level,
              tier: e.tier,
              snippet: s,
            },
            locale,
          )
        }
      }
    }

    return [...perSlug.entries()]
      .map(([slug, hits]) => ({ slug, hits }))
      .sort((a, b) => {
        // Typing a hero's name must put that hero first: text-only matches
        // can tie a name match on hit count and would win the alphabetical
        // tiebreak.
        const nameDelta = Number(namedSlugs.has(b.slug)) - Number(namedSlugs.has(a.slug))
        if (nameDelta !== 0) return nameDelta
        const rankDelta = bestRank.get(a.slug)! - bestRank.get(b.slug)!
        if (rankDelta !== 0) return rankDelta
        if (b.hits.length !== a.hits.length) return b.hits.length - a.hits.length
        return curatedHeroName(a.slug, appLang.value).localeCompare(
          curatedHeroName(b.slug, appLang.value),
        )
      })
  })
}
