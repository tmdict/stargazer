// One reading of a glossary term for everything that shows one: the Glossary
// page, the keyword pop-ups in skill text and the search. The game's words in
// the data pack come first; the site's own words fill what the game leaves
// out.

import { GLOSSARY, GLOSSARY_GROUPS, glossaryWords, type GlossaryGroup } from '@/lib/glossary'
import type { SkillLocale } from '@/lib/types/i18n'
import type { GlossaryKeyword, SkillGlossary } from '@/lib/types/skill'
import { loadKeywordImages } from '@/utils/imageLoader'
import { loadGlossaryLocales } from '@/utils/localeLoader'

export interface GlossaryTerm {
  key: string
  name: string
  description: string | null
  note: string | null
  picture: string | null
}

const packEntries = new WeakMap<SkillGlossary, Map<string, GlossaryKeyword>>()

function packEntry(pack: SkillGlossary, key: string): GlossaryKeyword | undefined {
  let entries = packEntries.get(pack)
  if (!entries) {
    entries = new Map([...pack.stats, ...pack.keywords].map((entry) => [entry.key, entry]))
    packEntries.set(pack, entries)
  }
  return entries.get(key)
}

/** A term as `lang` reads it, from that language's pack glossary. Outside the
 * app languages a term the game leaves unnamed reads as its key, and one it
 * leaves undescribed has a picture at most. */
export function glossaryTerm(pack: SkillGlossary, key: string, lang: SkillLocale): GlossaryTerm {
  const { name, description, note } = glossaryWords(
    packEntry(pack, key),
    loadGlossaryLocales()[key],
    lang,
  )
  return {
    key,
    name: name ?? key,
    description: description ?? null,
    note: note ?? null,
    picture: loadKeywordImages()[key] ?? null,
  }
}

// A term's rough height in lines of text. The columns are shared out from the
// words alone, so the pre-rendered page and the browser's split alike.
const LINE_WIDTH = 70
const PICTURE_LINES = 8
const NAME_LINES = 2

function textLines(text: string | null): number {
  if (!text) return 0
  return text.split('\n').reduce((lines, line) => {
    let width = 0
    for (const char of line) width += char.codePointAt(0)! >= 0x2e80 ? 2 : 1
    return lines + Math.max(1, Math.ceil(width / LINE_WIDTH))
  }, 0)
}

const termLines = (term: GlossaryTerm): number =>
  NAME_LINES +
  textLines(term.description) +
  textLines(term.note) +
  (term.picture ? PICTURE_LINES : 0)

type Columns = [[GlossaryTerm[], GlossaryTerm[]], [GlossaryTerm[], GlossaryTerm[]]]

/** A group's terms cut into the halves and parts of the page's
 * `reading-columns`, so a term keeps its column when another opens. Each cut
 * makes the tallest column, then the next, as short as it can be, and a tie
 * keeps the earlier columns fuller, which the column dividers rely on. */
export function glossaryColumns(terms: GlossaryTerm[]): Columns {
  const sums = [0]
  for (const term of terms) sums.push(sums[sums.length - 1] + termLines(term))
  const size = (from: number, to: number): number => sums[to] - sums[from]
  const end = terms.length

  let half = 0
  let halfTallest = Infinity
  for (let cut = 0; cut <= end; cut++) {
    const tallest = Math.max(size(0, cut), size(cut, end))
    if (tallest <= halfTallest) {
      half = cut
      halfTallest = tallest
    }
  }

  let [first, second] = [0, 0]
  let best = [Infinity, Infinity]
  for (let a = 0; a <= end; a++) {
    for (let b = a; b <= end; b++) {
      const [tallest, next] = [size(0, a), size(a, b), size(b, end)].sort((x, y) => y - x)
      if (tallest < best[0] || (tallest === best[0] && next <= best[1])) {
        first = a
        second = b
        best = [tallest, next]
      }
    }
  }

  // The middle parts stack in the middle of three columns, so the half's cut
  // has to fall between the thirds'.
  half = Math.min(Math.max(half, first), second)
  return [
    [terms.slice(0, first), terms.slice(first, half)],
    [terms.slice(half, second), terms.slice(second)],
  ]
}

/** The Glossary page's terms in `lang`, group by group. */
export function glossaryGroups(
  pack: SkillGlossary,
  lang: SkillLocale,
): { group: GlossaryGroup; terms: GlossaryTerm[] }[] {
  return GLOSSARY_GROUPS.map((group) => ({
    group,
    terms: GLOSSARY[group].map((key) => glossaryTerm(pack, key, lang)),
  }))
}
