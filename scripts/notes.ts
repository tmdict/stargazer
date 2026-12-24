// npm run notes lists where a skill note's translation differs from its English
// in what can be compared without reading it: the numbers, the hero and skill
// names, and the bold opening words. It only prints. A line is a place to look
// at, not a mistake: a translation may write a number as a word.
//
// npm run notes -- ru lists one language.

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { argv, exit } from 'node:process'
import { fileURLToPath } from 'node:url'

import { SKILL_LOCALE_CODES, type SkillLocale } from '../src/lib/types/i18n.ts'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const TEXT = join(ROOT, 'src', 'pack', 'text', 'skill')
const FOLDERS = ['src/content/rule', 'src/content/skill']
const TRANSLATIONS = SKILL_LOCALE_CODES.filter((lang) => lang !== 'en')
const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']

type HeroText = Record<string, { name?: string; n?: string }>

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T

// Every hero and skill name in English with the game's name in `lang`, longest
// first, so that a name inside a longer one is not taken for a name of its own.
function gameNames(lang: SkillLocale): [english: string, own: string][] {
  const names = new Map<string, string>()
  for (const file of readdirSync(join(TEXT, 'en'))) {
    if (!file.endsWith('.json') || file.startsWith('_')) continue
    const english = read<HeroText>(join(TEXT, 'en', file))
    const own = read<HeroText>(join(TEXT, lang, file))
    for (const [part, { name, n }] of Object.entries(english)) {
      const from = name ?? n
      const to = own[part]?.name ?? own[part]?.n
      if (from && to) names.set(from, to)
    }
  }
  return [...names].sort(([a], [b]) => b.length - a.length)
}

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Finds a name whatever its ending: Russian changes the end of a name with its
// place in the sentence. Only the last letter is left open, since two heroes'
// names can differ in the one before it. A word of three letters or fewer, and
// one in a script without word endings, is matched whole.
function namePattern(name: string): RegExp {
  const words = name.split(' ').map((word) => {
    if (word.length <= 3 || !/^[\p{Script=Latin}\p{Script=Cyrillic}]+$/u.test(word))
      return escape(word)
    return `${escape(word.slice(0, -1))}\\p{L}*`
  })
  return new RegExp(words.join(' '), 'u')
}

// Japanese writes a map's number as one character, which NFKC takes apart.
const numbers = (text: string): string[] =>
  text.normalize('NFKC').match(/\d+|(?<!\p{Script=Latin})[IV]+(?!\p{Script=Latin})/gu) ?? []

function without(list: readonly string[], taken: readonly string[]): string[] {
  const left = [...taken]
  return list.filter((item) => {
    const at = left.indexOf(item)
    if (at >= 0) left.splice(at, 1)
    return at < 0
  })
}

function differences(
  english: string,
  own: string,
  names: readonly [english: string, own: string][],
): string[] {
  const found: string[] = []

  const words = english.toLowerCase().match(/[a-z]+/g) ?? []
  const spelled = words.map((word) => String(NUMBER_WORDS.indexOf(word)))
  const missing = without(numbers(english), numbers(own))
  // A lone I is also a word in Italian and Polish.
  const added = without(numbers(own), [...numbers(english), ...spelled]).filter((n) => n !== 'I')
  if (missing.length > 0) found.push(`number missing: ${missing.join(', ')}`)
  if (added.length > 0) found.push(`number added: ${added.join(', ')}`)

  let rest = english
  for (const [from, to] of names) {
    const pattern = new RegExp(`(?<!\\p{L})${escape(from)}(?!\\p{L})`, 'gu')
    if (!pattern.test(rest)) continue
    rest = rest.replace(pattern, ' ')
    if (!namePattern(to).test(own)) found.push(`name missing: ${from} (${to})`)
  }

  const bold = (text: string): string => `${text.split('**').length - 1}${text.startsWith('**')}`
  if (bold(english) !== bold(own)) found.push('bold opening words differ')
  return found
}

const asked = argv.slice(2)
const unknown = asked.filter((lang) => !(TRANSLATIONS as readonly string[]).includes(lang))
if (unknown.length > 0) {
  console.error(
    `notes: no translation in ${unknown.join(', ')}; there are ${TRANSLATIONS.join(', ')}`,
  )
  exit(1)
}
if (!existsSync(TEXT)) {
  console.error('notes: the names come from the data pack, and there is none')
  exit(1)
}

const files = FOLDERS.flatMap((folder) =>
  readdirSync(join(ROOT, folder), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.json'))
    .map((file) => join(ROOT, folder, file)),
).sort()

for (const lang of TRANSLATIONS) {
  if (asked.length > 0 && !asked.includes(lang)) continue
  const names = gameNames(lang)
  let texts = 0
  let lines = 0
  for (const file of files) {
    for (const [name, text] of Object.entries(
      read<Record<string, { en: string } & Partial<Record<SkillLocale, string>>>>(file),
    )) {
      texts++
      if (!text[lang]) {
        lines++
        console.log(`${lang}  ${relative(ROOT, file)}  ${name}  text missing`)
        continue
      }
      for (const difference of differences(text.en, text[lang], names)) {
        lines++
        console.log(`${lang}  ${relative(ROOT, file)}  ${name}  ${difference}`)
      }
    }
  }
  console.log(`${lang}: ${lines} lines to look at in ${texts} texts\n`)
}
