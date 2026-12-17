/* The search's results beside the heroes: Glossary terms and guide pages,
 * matched by name in the site's language, which is the one their pages read
 * in. */

import { computed, watch, type ComputedRef, type Ref } from 'vue'

import type { GlossaryGroup } from '@/lib/glossary'
import { glossaryTermPath } from '@/lib/guide'
import type { AppLocale } from '@/lib/types/i18n'
import { glossaryGroups, type GlossaryTerm } from '@/utils/glossary'
import { guideMenu, type GuideMenuEntry } from '@/utils/guideMenu'
import { DENSE_SCRIPT_RE, wordStartTest } from '@/utils/searchHighlight'
import { getSkillLanguage, loadSkillLocale } from '@/utils/skillLocale'

export interface TermMatch {
  term: GlossaryTerm
  group: GlossaryGroup
  href: string
}

export interface PageMatch {
  entry: GuideMenuEntry
  section: string
}

export interface GuideSearchResult {
  terms: TermMatch[]
  pages: PageMatch[]
}

const NONE: GuideSearchResult = { terms: [], pages: [] }

/** A name is matched at the start of one of its words, so a hero's name half
 * typed ("sil") does not bring up every term that holds those letters, and
 * from two letters, or one character of Chinese, Japanese or Korean. A page
 * is also found by a whole word of its section's name ("pvp"). Terms wait for
 * the site language's skill text, which carries the game's wording of them;
 * the first query asks for it. */
export function useGuideSearch(
  query: Ref<string>,
  appLang: Ref<AppLocale>,
): ComputedRef<GuideSearchResult> {
  watch(query, (q) => {
    if (q.trim()) loadSkillLocale(appLang.value).catch(() => {})
  })

  return computed(() => {
    const q = query.value.trim()
    if (q.length < (DENSE_SCRIPT_RE.test(q) ? 1 : 2)) return NONE
    const lang = appLang.value
    const startsWord = wordStartTest(q)
    const lc = q.toLowerCase()

    // The term typed in full first, then one that opens with the query.
    const rank = (name: string): number => {
      const lower = name.toLowerCase()
      return lower === lc ? 0 : lower.startsWith(lc) ? 1 : 2
    }
    const pack = getSkillLanguage(lang)?.glossary
    const terms: TermMatch[] = pack
      ? glossaryGroups(pack, lang)
          .flatMap(({ group, terms }) =>
            terms
              .filter((term) => startsWord(term.name))
              .map((term) => ({ term, group, href: glossaryTermPath(term.key) })),
          )
          .sort((a, b) => rank(a.term.name) - rank(b.term.name))
      : []

    const pages: PageMatch[] = guideMenu(lang).flatMap((section) => {
      const named = section.label
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .includes(lc)
      return section.entries
        .filter((entry) => named || startsWord(entry.label))
        .map((entry) => ({ entry, section: section.label }))
    })

    return { terms, pages }
  })
}
