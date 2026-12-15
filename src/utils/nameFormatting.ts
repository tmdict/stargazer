import type { CharacterType } from '@/lib/types/character'
import type { AppLocale } from '@/lib/types/i18n'
import { loadPhantimalLocales } from '@/utils/localeLoader'

/**
 * Localized display name with formatted-slug fallback: the homegrown i18n's
 * t() returns the key unchanged when no translation exists.
 * e.g., ('character', 'lily-may') -> t('character.lily-may') or 'Lily May'
 */
export function localizedDisplayName(
  t: (key: string) => string,
  category: string,
  name: string,
): string {
  const key = `${category}.${name}`
  const translated = t(key)
  return translated !== key ? translated : formatDisplayName(name)
}

// A map's name as the map lists show it: `Arena I`, `Preset SR13`.
export const mapDisplayName = (t: (key: string) => string, key: string, name: string): string =>
  `${t(key.startsWith('preset') ? 'app.preset' : 'app.arena')} ${name}`

// A word's first character, whole: an index into the string would split a
// character outside the basic plane.
export const initialOf = (word: string): string => [...word][0] ?? ''

/** The start of `word` that none of `others` starts with: its first character,
 * or more where another word starts alike. */
export const distinctStart = (word: string, others: readonly string[]): string => {
  const chars = [...word]
  for (let length = 1; length < chars.length; length++) {
    const start = chars.slice(0, length).join('')
    if (!others.some((other) => other.startsWith(start))) return start
  }
  return word
}

/**
 * A character's display name. Placeholders are named by their faction via the
 * game labels: their slug is an icon key, not a character locale key.
 */
export function characterDisplayName(
  t: (key: string) => string,
  character: Pick<CharacterType, 'name' | 'faction' | 'placeholder'>,
): string {
  return character.placeholder
    ? t(`game.${character.faction}`)
    : localizedDisplayName(t, 'character', character.name)
}

/** A phantimal's name, from its seasonal locale file. */
export function phantimalDisplayName(locale: AppLocale, name: string): string {
  return loadPhantimalLocales()[name]?.[locale] || formatDisplayName(name)
}

/**
 * Convert dash-separated names to display format with spaces
 * e.g., 'lily-may' -> 'Lily May'
 */
export function formatDisplayName(name: string): string {
  return name
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/**
 * Convert dash-separated names to CamelCase for file names
 * e.g., 'lily-may' -> 'LilyMay'
 */
export function formatToCamelCase(name: string): string {
  return name
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('')
}
