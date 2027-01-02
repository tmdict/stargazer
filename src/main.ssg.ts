import { createPinia } from 'pinia'
import { ViteSSG } from 'vite-ssg'

import App from './App.vue'
import { vScrollChain } from '@/directives/scrollChain'
import { installRouterGuards, routes, scrollBehavior } from '@/router/routes'

import './styles/base.css'
import './styles/columns.css'
import './styles/controls.css'
import './styles/page.css'
import './styles/variables.css'

/**
 * SSG Entry Point
 *
 * columns.css is imported here and in main.ts because only views loaded on demand
 * use it: in a chunk with no component of its own, no built page would name it.
 *
 * Uses the same route definitions as the SPA (imported from router/routes.ts)
 * to ensure consistency between modes. vite-ssg pre-renders every route in
 * vite.config's getSSGRoutes: the skill permalinks across all SKILL_LOCALES
 * languages, the guide pages, Help per app locale, the interactive shells
 * (/, /share, /skills, /teams), which carry canonical/meta, and the not-found
 * page. The client draws each page afresh over the baked HTML.
 *
 * Chrome locale comes from an app-locale URL prefix (App.vue store sync);
 * skill pages read their text locale from the :textLocale route param.
 */
export const createApp = ViteSSG(App, { routes, scrollBehavior }, async ({ app, router }) => {
  app.use(createPinia())
  app.directive('scroll-chain', vScrollChain)
  installRouterGuards(router)
})
