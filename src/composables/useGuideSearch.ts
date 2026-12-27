/* The search's pages: Glossary terms, guide pages and the Skills pages, matched
 * by name in the site's language, which is the one most of them read in. */

import { computed, watch, type ComputedRef, type Ref } from 'vue'

import type { GlossaryGroup } from '@/lib/glossary'
import { glossaryTermPath } from '@/lib/guide'
import type { AppLocale, SkillLocale } from '@/lib/types/i18n'
import { glossaryGroups, type GlossaryTerm } from '@/utils/glossary'
import { guideMenu, type GuideMenuEntry } from '@/utils/guideMenu'
import { nameMinLength, wordStartTest } from '@/utils/searchHighlight'
import { appLabel } from '@/utils/skillLabels'
import { getSkillLanguage, loadSkillLocale } from '@/utils/skillLocale'
import { skillsMenu } from '@/utils/skillsMenu'

export interface TermMatch {
  term: GlossaryTerm
  group: GlossaryGroup
  href: string
}

export interface PageMatch {
  entry: Pick<GuideMenuEntry, 'key' | 'label' | 'to' | 'outside'> & { blurb?: string }
  // Where the page is filed, as its place in the menus reads.
  filed: string
}

export interface PageSection {
  key: string
  label: string
  pages: PageMatch[]
}

/** Every page the search lists, under the headings it opens on. */
export function pageSections(lang: AppLocale, textLang: SkillLocale): PageSection[] {
  const skills = appLabel('skills', lang)
  const guide = appLabel('guide', lang)
  return [
    {
      key: 'skills',
      label: skills,
      pages: skillsMenu(lang, textLang).flatMap(({ entries }) =>
        entries.map(({ key, title, to }) => ({
          entry: { key: `skills-${key}`, label: title, to },
          filed: skills,
        })),
      ),
    },
    ...guideMenu(lang).map(({ key, label, entries }) => ({
      key: `guide-${key}`,
      label,
      pages: entries.map((entry) => ({ entry, filed: `${guide} · ${label}` })),
    })),
  ]
}

export interface GuideSearchResult {
  terms: TermMatch[]
  pages: PageMatch[]
}

const NONE: GuideSearchResult = { terms: [], pages: [] }

/** A name is matched at the start of one of its words, so a hero's name half
 * typed ("sil") does not bring up every term that holds those letters, and
 * from two letters, or one character of Chinese, Japanese or Korean. A page
 * is also found by a whole word of its heading's name ("pvp"). Terms wait for
 * the site language's skill text, which carries the game's wording of them;
 * the first query asks for it. */
export function useGuideSearch(
  query: Ref<string>,
  appLang: Ref<AppLocale>,
  textLang: Ref<SkillLocale>,
): ComputedRef<GuideSearchResult> {
  watch(query, (q) => {
    if (q.trim()) loadSkillLocale(appLang.value).catch(() => {})
  })

  return computed(() => {
    const q = query.value.trim()
    if (q.length < nameMinLength(q)) return NONE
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

    const pages = pageSections(lang, textLang.value).flatMap((section) => {
      const named = section.label
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .includes(lc)
      return section.pages.filter(({ entry }) => named || startsWord(entry.label))
    })

    return { terms, pages }
  })
}
