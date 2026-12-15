import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { installFirstVisitLocale } from '@/composables/useLocaleSwitch'
import { stubLocalStorage } from '../fixtures/storage'

const Page = { render: () => null }

function start(languages: string[]): Router {
  vi.stubGlobal('navigator', { languages })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Page },
      { path: '/skills', component: Page },
      { path: '/zh/help', component: Page },
    ],
  })
  installFirstVisitLocale(router)
  return router
}

describe('installFirstVisitLocale', () => {
  beforeEach(() => {
    stubLocalStorage()
    vi.stubEnv('SSR', false)
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it("adds the browser's first site language to the first address only, keeping its query and hash", async () => {
    const router = start(['fr-FR', 'zh-TW', 'en-US'])

    await router.push('/skills?tag=debuff#top')
    expect(router.currentRoute.value.fullPath).toBe('/skills?tag=debuff&lang=zh#top')

    await router.push('/')
    expect(router.currentRoute.value.fullPath).toBe('/')
  })

  it.each([
    { name: 'a saved pick', languages: ['ko-KR'], saved: 'en', url: '/skills' },
    { name: 'English ahead in the list', languages: ['fr-FR', 'en-US', 'ko-KR'], url: '/skills' },
    { name: 'an app-locale prefix', languages: ['ko-KR'], url: '/zh/help' },
    { name: "a link's own language", languages: ['ko-KR'], url: '/skills?lang=zh' },
  ])('leaves the address alone with $name', async ({ languages, saved, url }) => {
    if (saved) localStorage.setItem('stargazer.locale', saved)
    const router = start(languages)

    await router.push(url)

    expect(router.currentRoute.value.fullPath).toBe(url)
  })
})
