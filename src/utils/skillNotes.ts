/* A hero's notes: the optional commentary file at
 * src/content/skill/<slug>/<HeroName>.<app locale>.vue, one lazy chunk per
 * file. A skill page shows its notes in the first render, as the pre-rendered
 * page has them, so the skill route's guard warms them and the reader reads
 * them synchronously. */

import { shallowReactive, type Component } from 'vue'

import { APP_LOCALES, isAppLocale, type AppLocale, type SkillLocale } from '@/lib/types/i18n'
import { formatToCamelCase } from '@/utils/nameFormatting'

const modules = import.meta.glob<{ default: Component }>('@/content/skill/*/*.vue')
const warmed = shallowReactive(new Map<string, Component>())
const loading = new Map<string, Promise<void>>()

const notePath = (slug: string, locale: AppLocale): string =>
  `/src/content/skill/${slug}/${formatToCamelCase(slug)}.${locale}.vue`

/** The language a hero's notes show in: the text locale when it is an app
 * locale, then the chrome locale, then English. Null when the hero has none. */
export function skillNoteLocale(
  slug: string,
  textLocale: SkillLocale,
  chromeLocale: AppLocale,
): AppLocale | null {
  const candidates: AppLocale[] = isAppLocale(textLocale)
    ? [textLocale, chromeLocale, 'en']
    : [chromeLocale, 'en']
  return candidates.find((locale) => notePath(slug, locale) in modules) ?? null
}

/** Fetches one notes file; resolves at once when it is warm or does not exist. */
export function loadSkillNotes(slug: string, locale: AppLocale): Promise<void> {
  const path = notePath(slug, locale)
  const loader = modules[path]
  if (!loader || warmed.has(path)) return Promise.resolve()
  let promise = loading.get(path)
  if (!promise) {
    promise = loader()
      .then((module) => {
        warmed.set(path, module.default)
      })
      .finally(() => loading.delete(path))
    loading.set(path, promise)
  }
  return promise
}

/** Sync read of a hero's notes; null until warmed. */
export function getSkillNotes(slug: string, locale: AppLocale): Component | null {
  return warmed.get(notePath(slug, locale)) ?? null
}

/** Warms the notes a skill page can show in its first render. Under a
 * text-only prefix that depends on the chrome locale, so each app locale's
 * file is warmed. Never rejects: the reader fetches what is missing. */
export async function warmSkillNotes(slug: string, textLocale: SkillLocale): Promise<void> {
  const locales = isAppLocale(textLocale) ? [textLocale] : APP_LOCALES
  await Promise.allSettled(locales.map((locale) => loadSkillNotes(slug, locale)))
}
