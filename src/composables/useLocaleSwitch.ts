import { useRoute, useRouter, type Router } from 'vue-router'

import { skillTextPathIn } from '@/lib/skillPath'
import { isAppLocale, type AppLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { splitLocalePath } from '@/utils/routeLocale'

/**
 * Gives a visitor with no saved language the `?lang=` link for their browser's
 * language, which the app then reads as it reads any such link. The first
 * navigation takes it, before any page is set up: a page that corrects its own
 * address as it opens starts a navigation of its own, and a later one for the
 * language would cancel it. Only where `?lang=` is read, on an address with
 * no app-locale prefix.
 */
export function installFirstVisitLocale(router: Router): void {
  if (import.meta.env.SSR) return
  let first = true
  router.beforeEach((to) => {
    if (!first) return
    first = false
    if (splitLocalePath(to.path).locale) return
    if (typeof to.query.lang === 'string' && isAppLocale(to.query.lang)) return
    const locale = useI18nStore().firstVisitLocale()
    if (!locale) return
    return { path: to.path, query: { ...to.query, lang: locale }, hash: to.hash, replace: true }
  })
}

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
    // A site-language pick resets the skill text to that language, so a page of
    // skill text moves under any prefix, `/fr/...` included. The item an address
    // links to has the same name in every language.
    const { skillText, skillKind } = route.meta
    if (skillText) return skillTextPathIn(locale, route.path) + (skillKind ? route.hash : '')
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
