import type {
  RouteLocationNormalized,
  Router,
  RouteRecordRaw,
  RouterScrollBehavior,
} from 'vue-router'

import { installFirstVisitLocale } from '@/composables/useLocaleSwitch'
import { installPopupLinkGuard } from '@/composables/usePopupLink'
import {
  guidePath,
  HD_INTERACTIONS_PATH,
  HD_SHOP_PATH,
  HD_SHOP_PROBABILITY_PATH,
  SL_GENERATOR_PATH,
  SL_LISTS_PATH,
  SL_RULES_PATH,
  WWW_PATH,
} from '@/lib/guide'
import { HONOR_DUEL_IN_PACK } from '@/lib/hd/pack'
import { helpPath } from '@/lib/help'
import { PRIVACY_PATH } from '@/lib/site'
import { SKILL_KINDS, type SkillKind } from '@/lib/skillKinds'
import { APP_LOCALES, SKILL_LOCALE_CODES, type SkillLocale } from '@/lib/types/i18n'
import { isChunkLoadError, reloadOntoCurrentBuild } from '@/utils/chunkRecovery'
import { loadSkillItems } from '@/utils/skillItems'
import { loadSkillLocale } from '@/utils/skillLocale'
import { loadSkillNotes } from '@/utils/skillNotes'

declare module 'vue-router' {
  interface RouteMeta {
    // A page of skill text: its address opens with the language of that text,
    // which need not be one of the site's.
    skillText?: boolean
    // The Skills page of a kind of unit or item.
    skillKind?: SkillKind
  }
}

/**
 * Shared route definitions used by both SPA and SSG modes.
 *
 * These routes define the structure of the application and are imported by:
 * - src/router/index.ts (for SPA mode)
 * - src/main.ssg.ts (for SSG mode)
 */

// The prefix of a skill-text page: one route across all the skill-text
// languages, with the param anchored to their exact set, so that anything else
// falls through to the not-found page. Chrome follows it only when it is also an
// app locale (see routeLocale.ts).
const SKILL_LOCALE_PREFIX = `/:textLocale(${SKILL_LOCALE_CODES.join('|')})`

// The locale chunk must be warm before a skill route renders: vite-ssg
// renders each route exactly once with no Suspense, so an un-awaited chunk
// would bake fallback text into the static HTML (and the meta description
// would be scraped from the wrong language). A hero's notes, and the items of
// a page that lists them, are warmed with it, so the static HTML has them.
// Client navigation shares the warm-up, so the pages stay synchronous
// components.
//
// A global beforeResolve, not beforeEnter on the record: beforeEnter skips
// param-only navigation, and the globe menu's locale switch is exactly that
// (same record, new :textLocale).
async function warmSkillPage(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
): Promise<boolean | void> {
  // A move within the page has its text already, or has said that it could not
  // be loaded, and the full navigation below would load nothing for one.
  if (!to.meta.skillText || to.path === from.path) return
  const textLocale = to.params.textLocale as SkillLocale
  const { skillKind } = to.meta
  // The reader fetches what is missing, so a failure here is left to it.
  const notes = skillKind ? null : loadSkillNotes(to.params.name as string).catch(() => {})
  try {
    await (skillKind ? loadSkillItems(skillKind, textLocale) : loadSkillLocale(textLocale))
  } catch {
    // Chunk fetch failed: offline, or a stale tab importing a re-hashed chunk
    // after a deploy. A hard navigation picks up fresh HTML and chunk URLs; on
    // the initial load (nothing fresher to fetch) proceed and let the reader
    // say the text could not be loaded.
    if (!import.meta.env.SSR && from.matched.length > 0) {
      window.location.assign(to.fullPath)
      return false
    }
  }
  await notes
}

// A stale tab's failed route chunk would leave vue-router swallowing the
// aborted navigation: header clicks die until a hard refresh. Recover by
// completing the click as a full navigation onto the new build.
function installChunkErrorRecovery(router: Router): void {
  if (import.meta.env.SSR) return
  router.onError((error, to) => {
    if (isChunkLoadError(error)) reloadOntoCurrentBuild(to.fullPath)
  })
}

// One installer for both entries (SPA router/index.ts, SSG main.ssg.ts), so
// the guard set cannot drift between them.
export function installRouterGuards(router: Router): void {
  // Awaited by each pre-render's navigation, so baked pages carry real text.
  router.beforeResolve(warmSkillPage)
  installChunkErrorRecovery(router)
  installPopupLinkGuard(router)
  installFirstVisitLocale(router)
}

// Back/forward restores the reader's position (providing scrollBehavior at
// all flips history.scrollRestoration to manual, so the saved position must
// win even on hash-bearing URLs); fresh hash links (search-overlay deep
// links to a skill section) scroll to their anchor. Everything else is left
// alone: a page that wants another position on a change of content sets it
// itself, as the skills page does when it opens another hero or kind (SkillsBrowser).
// Shared by both entries like the routes and the warm-up guard.
export const scrollBehavior: RouterScrollBehavior = (to, from, savedPosition) => {
  if (savedPosition) return savedPosition
  // A change of the query alone (the language, a chip) keeps the reader's place.
  if (to.path === from.path && to.hash === from.hash && to.fullPath !== from.fullPath) {
    return false
  }
  if (to.hash) return anchorPosition(to.hash)
  return false
}

// The router sets an anchor's top edge on the window's and ignores its
// scroll-margin-top, the gap a page leaves above its anchors to clear a pinned
// bar, so the gap is passed as the offset.
function anchorPosition(hash: string): { el: Element; top: number } | false {
  const el = document.getElementById(hash.slice(1))
  return el ? { el, top: parseFloat(getComputedStyle(el).scrollMarginTop) } : false
}

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: '/share',
    name: 'share',
    component: () => import('@/views/ShareView.vue'),
  },
  {
    path: `${SKILL_LOCALE_PREFIX}/skill/:name`,
    name: 'skill',
    component: () => import('@/views/SkillView.vue'),
    props: true, // Pass route params as props for better testability
    meta: { skillText: true },
  },
  ...SKILL_KINDS.filter(({ duel }) => !duel || HONOR_DUEL_IN_PACK).map(({ key, path }) => ({
    path: `${SKILL_LOCALE_PREFIX}/skills/${path}`,
    name: `skills-${key}`,
    component: () => import('@/views/SkillView.vue'),
    props: true,
    meta: { skillText: true, skillKind: key },
  })),
  {
    path: guidePath('index'),
    name: 'guide',
    component: () => import('@/views/GuideView.vue'),
  },
  {
    path: guidePath('upgrades'),
    name: 'guide-upgrades',
    component: () => import('@/views/GuideUpgradesView.vue'),
  },
  {
    path: guidePath('mechanics'),
    name: 'guide-mechanics',
    component: () => import('@/views/GuideMechanicsView.vue'),
  },
  {
    path: guidePath('factions'),
    name: 'guide-factions',
    component: () => import('@/views/GuideFactionsView.vue'),
  },
  {
    path: guidePath('damage'),
    name: 'guide-damage',
    component: () => import('@/views/GuideDamageView.vue'),
  },
  {
    path: guidePath('glossary'),
    name: 'guide-glossary',
    component: () => import('@/views/GuideGlossaryView.vue'),
  },
  {
    path: SL_GENERATOR_PATH,
    name: 'guide-sl',
    component: () => import('@/views/GuideSlView.vue'),
  },
  {
    path: SL_RULES_PATH,
    name: 'guide-sl-rules',
    component: () => import('@/views/GuideSlRulesView.vue'),
  },
  {
    path: SL_LISTS_PATH,
    name: 'guide-sl-lists',
    component: () => import('@/views/GuideSlListsView.vue'),
  },
  {
    path: WWW_PATH,
    name: 'guide-www',
    component: () => import('@/views/GuideWwwView.vue'),
  },
  {
    path: HD_SHOP_PATH,
    name: 'guide-hd-shop',
    component: () => import('@/views/GuideHdShopView.vue'),
  },
  {
    path: HD_SHOP_PROBABILITY_PATH,
    name: 'guide-hd-shop-probability',
    component: () => import('@/views/GuideHdShopProbabilityView.vue'),
  },
  {
    path: HD_INTERACTIONS_PATH,
    name: 'guide-hd-interactions',
    component: () => import('@/views/GuideHdInteractionsView.vue'),
  },
  // Help exists per app locale: its content is hand-written in those.
  ...APP_LOCALES.map((locale) => ({
    path: helpPath(locale),
    name: `help-${locale}`,
    component: () => import('@/views/HelpView.vue'),
  })),
  {
    path: PRIVACY_PATH,
    name: 'privacy',
    component: () => import('@/views/PrivacyView.vue'),
  },
  {
    path: '/skills',
    name: 'skills',
    component: () => import('@/views/SkillView.vue'),
  },
  {
    path: '/teams',
    name: 'teams',
    component: () => import('@/views/TeamsView.vue'),
  },
  // Unknown URLs (stale links, typos). The build renders this view once, at
  // NOT_FOUND_PATH, as the page the host answers them with.
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
  },
]
