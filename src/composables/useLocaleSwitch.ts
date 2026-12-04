import { useRoute, useRouter } from 'vue-router'

import { skillPath } from '@/lib/skillPath'
import type { AppLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { splitLocalePath } from '@/utils/routeLocale'

/**
 * Switching the site language while respecting URL authority: on a
 * locale-prefixed route (`/en/...`, `/zh/...`) the path stays the source of
 * truth, so the switch is a move to the sibling-locale URL; elsewhere the
 * locale is the stored preference, and the address takes it as `?lang=`, the
 * link that opens the page in that language.
 */
export function useLocaleSwitch() {
  const route = useRoute()
  const router = useRouter()
  const i18n = useI18nStore()

  /** The current page in `locale`; undefined where the path carries no locale. */
  const target = (locale: AppLocale): string | undefined => {
    // A site-language pick resets the skill text to that language, so a skill
    // page moves under any prefix, `/ja/...` included.
    if (route.name === 'skill') return skillPath(locale, route.params.name as string)
    const { locale: current, rest } = splitLocalePath(route.path)
    return current ? `/${locale}${rest}` : undefined
  }

  /**
   * A pick from the language menu, whose row is itself the link to `target`
   * where there is one. Elsewhere `?lang=` replaces the entry's address, so a
   * pick adds no step for Back, which would show an address naming a language
   * the page is not in.
   */
  const select = (locale: AppLocale): void => {
    i18n.pickLocale(locale)
    if (target(locale) !== undefined) return
    void router.replace({ query: { ...route.query, lang: locale }, hash: route.hash })
  }

  /** A pick made off the menu, which also makes the move to `target`. */
  const pick = (locale: AppLocale): void => {
    select(locale)
    const to = target(locale)
    if (to) void router.push(to)
  }

  return { target, select, pick }
}
