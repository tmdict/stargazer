import { HIGHLIGHT_RE, splitHighlightToken, STAT_TAG_RE, statLabel } from './textHighlight'

/** Strips display-only tokens from skill descriptions: `[[value]]` and
 * `[[label|key]]` collapse to their visible text, `{stat}` is dropped. Search +
 * snippet rendering both operate on the cleaned form. */
export function cleanSkillText(raw: string): string {
  return raw
    .replace(HIGHLIGHT_RE, (_m, inner: string) => splitHighlightToken(inner).label)
    .replace(STAT_TAG_RE, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export interface Snippet {
  pre: string
  match: string
  post: string
}

export interface TextRange {
  start: number
  end: number
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const ACCENTED_LATIN_RE = /[À-ɏḀ-ỿ]/g
// Letters that Unicode does not take apart into a letter and its mark.
const BARE_LETTERS: Record<string, string> = { ı: 'i', ł: 'l', Ł: 'l', đ: 'd', Đ: 'd' }

/** Text as the searches compare it: lower case, with no accents on its Latin
 * letters, and every space a plain one, since game text joins some words with
 * a no-break space nobody types. Every character keeps its place, so an index
 * found here holds in `text`; toLowerCase alone would shift them, as it makes
 * two of İ. Other scripts keep their marks, which make different letters: が is
 * not か, and a Korean syllable would be left with its first consonant. */
export const foldText = (text: string): string =>
  text
    .replace(ACCENTED_LATIN_RE, (letter) => BARE_LETTERS[letter] ?? letter.normalize('NFD')[0]!)
    .replace(/\s/g, ' ')
    .toLowerCase()

/** A text beside its folded form, for a search's index. */
export const searchable = (text: string): { text: string; folded: string } => ({
  text,
  folded: foldText(text),
})

/** The first occurrence, whatever the case and the accents. */
export function findMatch(text: string, query: string): TextRange | null {
  if (!query) return null
  const start = foldText(text).indexOf(foldText(query))
  return start < 0 ? null : { start, end: start + query.length }
}

/** Han, kana and Hangul, which pack a word into a character or two. */
export const DENSE_SCRIPT_RE = /[぀-ヿ一-鿿가-힯]/

/** The shortest query that looks for a name by the start of its words: two
 * letters, or one character of a dense script. */
export const nameMinLength = (query: string): number => (DENSE_SCRIPT_RE.test(query) ? 1 : 2)

/** A test for `query` at the start of a word, so "stun" finds "stunned" and
 * not "Rüstung". A character of a dense script ends the word before it, as in
 * "チームHP", and a query in such a script matches anywhere, since its words
 * run together. */
export function wordStartTest(query: string): (text: string) => boolean {
  const escaped = escapeRegExp(foldText(query))
  const pattern = DENSE_SCRIPT_RE.test(query)
    ? escaped
    : `(?:^|[^\\p{L}\\p{N}\\p{M}]|${DENSE_SCRIPT_RE.source})${escaped}`
  const re = new RegExp(pattern, 'u')
  return (text) => re.test(foldText(text))
}

/** A stretch of text, flagged when a search hit covers it. */
export interface TextPiece {
  text: string
  marked: boolean
}

/** The whole of `text` in order with the given ranges marked. Ranges that
 * overlap or touch become one mark. */
export function markRanges(text: string, ranges: readonly TextRange[]): TextPiece[] {
  const merged: TextRange[] = []
  for (const range of [...ranges].sort((a, b) => a.start - b.start)) {
    const last = merged[merged.length - 1]
    if (last && range.start <= last.end) last.end = Math.max(last.end, range.end)
    else merged.push({ ...range })
  }
  const pieces: TextPiece[] = []
  let pos = 0
  for (const { start, end } of merged) {
    if (start > pos) pieces.push({ text: text.slice(pos, start), marked: false })
    pieces.push({ text: text.slice(start, end), marked: true })
    pos = end
  }
  if (pos < text.length || pieces.length === 0) {
    pieces.push({ text: text.slice(pos), marked: false })
  }
  return pieces
}

/** One run of skill text: a plain stretch, a `[[value]]` highlight, or a
 * `{stat}` stat chip; plain and value runs are flagged when they fall inside
 * the query match. */
export interface RichPiece {
  text: string
  kind: 'plain' | 'value' | 'stat'
  /** The stat tag, for the chip's color class. */
  tag?: string
  marked: boolean
}

/** Renders raw skill text as styled pieces with the first query match marked.
 * Matching runs on the corpus view of the text — chip labels skipped and
 * whitespace runs collapsed, as in {@link cleanSkillText} — so the mark lands
 * where the search hit; residual mismatches (a run split across a chip)
 * render unmarked. */
export function renderRichText(raw: string, query: string): RichPiece[] {
  const segments: Omit<RichPiece, 'marked'>[] = []
  const pushText = (text: string, kind: 'plain' | 'value') =>
    segments.push({ text: text.replace(/\s{2,}/g, ' '), kind })
  let last = 0
  for (const m of raw.matchAll(new RegExp(`${HIGHLIGHT_RE.source}|${STAT_TAG_RE.source}`, 'g'))) {
    if (m.index > last) pushText(raw.slice(last, m.index), 'plain')
    if (m[1] !== undefined) pushText(splitHighlightToken(m[1]).label, 'value')
    else if (m[2] !== undefined) segments.push({ text: statLabel(m[2]), kind: 'stat', tag: m[2] })
    last = m.index + m[0].length
  }
  if (last < raw.length) pushText(raw.slice(last), 'plain')

  const searchable = segments.map((s) => (s.kind === 'stat' ? '' : s.text)).join('')
  const match = findMatch(searchable, query)

  const pieces: RichPiece[] = []
  let pos = 0
  for (const s of segments) {
    if (s.kind === 'stat') {
      pieces.push({ ...s, marked: false })
      continue
    }
    const sStart = pos
    const sEnd = (pos += s.text.length)
    if (!match || sEnd <= match.start || sStart >= match.end) {
      pieces.push({ ...s, marked: false })
    } else {
      const a = Math.max(match.start, sStart) - sStart
      const b = Math.min(match.end, sEnd) - sStart
      if (a > 0) pieces.push({ text: s.text.slice(0, a), kind: s.kind, marked: false })
      pieces.push({ text: s.text.slice(a, b), kind: s.kind, marked: true })
      if (b < s.text.length) pieces.push({ text: s.text.slice(b), kind: s.kind, marked: false })
    }
  }
  return pieces
}

/** ±`context` chars around the first match. `text` is
 * expected to be already cleaned via {@link cleanSkillText}. */
export function renderSnippet(text: string, query: string, context = 30): Snippet | null {
  const match = findMatch(text, query)
  if (!match) return null

  const start = Math.max(0, match.start - context)
  const end = Math.min(text.length, match.end + context)
  return {
    pre: (start > 0 ? '…' : '') + text.slice(start, match.start),
    match: text.slice(match.start, match.end),
    post: text.slice(match.end, end) + (end < text.length ? '…' : ''),
  }
}
