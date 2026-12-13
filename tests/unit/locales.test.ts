import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { GLOSSARY } from '@/lib/glossary'
import { DUEL_HERO_PARTS, DUEL_ITEM_PARTS } from '@/lib/hd/interactions'
import { APP_LOCALES } from '@/lib/types/i18n'
import { formatToCamelCase } from '@/utils/nameFormatting'

/**
 * Guards the homegrown i18n's blind spots:
 *  1. a typo'd literal `t('cat.key')` only fails at runtime (renders the key)
 *  2. locale files could drift from one string per app locale unnoticed, or
 *     lose a `{placeholder}` in one language
 *  3. a hero note could exist in some app locales only, and its page would
 *     silently show another language's
 *  4. a hero's Honor Duel part could lack a language, or cover a skill the
 *     list of parts does not name, whose skill page would then show no link
 *  5. a part or a Glossary explanation found by its file name alone could
 *     lack a language, or match no term, and show nothing with no error
 *
 * Key resolution mirrors localeLoader: app/character/artifact/game keys are flat
 * filenames (subfolders are organizational).
 *
 * Dynamically-built keys (`app.${tag}`) are out of scope here; only literal
 * call sites are checked.
 */

const LOCALES_DIR = 'src/locales'
const T_CATEGORIES = ['app', 'character', 'artifact', 'game'] as const

function walkJsonFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walkJsonFiles(full))
    else if (entry.endsWith('.json')) out.push(full)
  }
  return out
}

function walkSourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      if (entry === 'locales' || entry === 'assets' || entry === 'data') continue
      out.push(...walkSourceFiles(full))
    } else if (entry.endsWith('.ts') || entry.endsWith('.vue')) {
      out.push(full)
    }
  }
  return out
}

function loadCategoryKeys(category: string): Map<string, Record<string, unknown>> {
  const dir = join(LOCALES_DIR, category)
  // Mirror the loaders' glob depth: app uses `**` (recursive); character/artifact/game use `*`
  const recursive = category === 'app'
  const files = recursive
    ? walkJsonFiles(dir)
    : readdirSync(dir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => join(dir, f))
  const keys = new Map<string, Record<string, unknown>>()
  for (const file of files) {
    const parts = file.split('/')
    const key = parts[parts.length - 1]!.replace(/\.json$/, '')
    // The loader silently overwrites colliding flat keys (e.g. a file in
    // app/messages/ shadowing one at the app root); fail loudly instead
    expect(keys.has(key), `duplicate locale key ${category}.${key} (${file})`).toBe(false)
    keys.set(key, JSON.parse(readFileSync(file, 'utf-8')))
  }
  return keys
}

describe('locale files', () => {
  const dicts = new Map(T_CATEGORIES.map((c) => [c as string, loadCategoryKeys(c)]))

  it('every entry has exactly one string per app locale', () => {
    const locales = [...APP_LOCALES].sort()
    for (const [category, entries] of dicts) {
      for (const [key, value] of entries) {
        expect(Object.keys(value).sort(), `${category}.${key}`).toEqual(locales)
        for (const locale of locales) {
          expect(typeof value[locale], `${category}.${key}.${locale}`).toBe('string')
        }
      }
    }
  })

  it('every entry carries the same placeholders in each app locale', () => {
    const placeholders = (text: unknown) =>
      String(text)
        .match(/\{[a-zA-Z]+\}/g)
        ?.sort() ?? []
    for (const [category, entries] of dicts) {
      for (const [key, value] of entries) {
        for (const locale of APP_LOCALES) {
          expect(placeholders(value[locale]), `${category}.${key}.${locale}`).toEqual(
            placeholders(value.en),
          )
        }
      }
    }
  })

  it('every hero note exists in each app locale', () => {
    const dir = 'src/content/skill'
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const slug = entry.name
      const files = readdirSync(join(dir, slug))
      for (const locale of APP_LOCALES) {
        expect(files, `${slug} (${locale})`).toContain(`${formatToCamelCase(slug)}.${locale}.vue`)
      }
    }
  })

  it('every Honor Duel hero part exists in each app locale and covers its listed skills', () => {
    const dir = 'src/content/hd/hero'
    expect(readdirSync(dir).sort()).toEqual(Object.keys(DUEL_HERO_PARTS).sort())
    for (const [slug, slots] of Object.entries(DUEL_HERO_PARTS)) {
      for (const locale of APP_LOCALES) {
        const file = join(dir, slug, `${formatToCamelCase(slug)}.${locale}.vue`)
        const covered = [...readFileSync(file, 'utf-8').matchAll(/slot-key="([a-z0-9]+)"/g)]
        expect(
          covered.map((m) => m[1]),
          `${slug} (${locale})`,
        ).toEqual([...slots])
      }
    }
  })

  it('every Honor Duel item part exists in each app locale and names items the mode has', () => {
    const dir = 'src/content/hd/item'
    expect(readdirSync(dir).sort()).toEqual(Object.keys(DUEL_ITEM_PARTS).sort())
    const items = ['equipment', 'artifact', 'artifact/inactive'].flatMap((folder) =>
      readdirSync(join('src/data/hd', folder)).map((file) => file.replace('.json', '')),
    )
    // An item's details link to the one part that is about it.
    const listed = Object.entries(DUEL_ITEM_PARTS).flatMap(([key, others]) => [key, ...others])
    expect(new Set(listed).size, 'an item in two parts').toBe(listed.length)
    expect(items).toEqual(expect.arrayContaining(listed))
    for (const key of Object.keys(DUEL_ITEM_PARTS)) {
      const files = readdirSync(join(dir, key))
      for (const locale of APP_LOCALES) {
        expect(files, `${key} (${locale})`).toContain(`${formatToCamelCase(key)}.${locale}.vue`)
      }
    }
  })

  it('every general Honor Duel part and Glossary explanation exists in each app locale', () => {
    const namesIn = (dir: string): string[] => {
      const files = readdirSync(dir)
      const names = [...new Set(files.map((file) => file.split('.')[0]!))]
      for (const name of names) {
        for (const locale of APP_LOCALES) {
          expect(files, `${name} (${locale})`).toContain(`${name}.${locale}.vue`)
        }
      }
      return names
    }
    namesIn('src/content/hd/general')
    const terms = Object.values(GLOSSARY).flat().map(formatToCamelCase)
    expect(terms).toEqual(expect.arrayContaining(namesIn('src/content/glossary')))
  })

  it('every literal t() key in src resolves to an existing entry', () => {
    const used = new Set<string>()
    for (const file of walkSourceFiles('src')) {
      const content = readFileSync(file, 'utf-8')
      // t('cat.name') / i18n.t('cat.name') — the leading non-letter excludes
      // identifiers that merely end in t (formatPercent, parseFloat, .at)
      for (const m of content.matchAll(/[^a-zA-Z]t\(\s*'([a-z][a-z0-9-]*\.[A-Za-z0-9/_-]+)'/g)) {
        used.add(m[1]!)
      }
    }

    expect(used.size).toBeGreaterThan(50) // sanity: the scan actually found keys

    const missing: string[] = []
    for (const key of used) {
      const [category, ...rest] = key.split('.')
      const dict = dicts.get(category!)
      if (!dict) continue // not an i18n category (e.g. unrelated dotted string)
      if (!dict.has(rest.join('.'))) missing.push(key)
    }

    expect(missing).toEqual([])
  })
})
