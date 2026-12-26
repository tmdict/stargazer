import { MECHANIC_TAGS } from '@/lib/mechanicTags'
import { APP_LOCALES, type AppLocale } from '@/lib/types/i18n'
import { foldText } from '@/utils/searchHighlight'
import { mechanicLabel } from '@/utils/skillLabels'

/** The mechanics a search finds, by name in any site language or by another
 * name the tag list gives. Each comes with the name that was found when it is
 * not the one the list shows, so that a reader sees why it is there. */
export function matchMechanics(
  query: string,
  keys: readonly string[],
  lang: AppLocale,
): Map<string, string | undefined> {
  const wanted = foldText(query)
  const found = new Map<string, string | undefined>()
  for (const key of keys) {
    const shown = mechanicLabel(key, lang)
    const others = [
      ...(MECHANIC_TAGS.get(key)?.aliases ?? []),
      ...APP_LOCALES.map((locale) => mechanicLabel(key, locale)),
    ]
    const name = [shown, ...others].find((text) => foldText(text).includes(wanted))
    if (name !== undefined) found.set(key, name === shown ? undefined : name)
  }
  return found
}
