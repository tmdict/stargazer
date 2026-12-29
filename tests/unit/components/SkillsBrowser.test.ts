// @vitest-environment jsdom
import { h, nextTick, type App } from 'vue'
import { createMemoryHistory, createRouter, RouterView, type Router } from 'vue-router'
import { createPinia } from 'pinia'
import { createHead } from '@unhead/vue/client'
import { afterEach, beforeEach, expect, it } from 'vitest'

import SkillView from '@/views/SkillView.vue'
import { vScrollChain } from '@/directives/scrollChain'
import { skillKindPath } from '@/lib/skillKinds'
import { mountInPage, unmountAll } from '../fixtures/mount'

const ARTIFACTS = skillKindPath('en', 'artifacts')

let page: HTMLElement
let router: Router

beforeEach(() => {
  window.scrollTo = () => {}
  Element.prototype.scrollIntoView = () => {}
  router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/skills', name: 'skills', component: SkillView },
      { path: '/:textLocale/skill/:name', name: 'skill', component: SkillView, props: true },
      {
        path: '/:textLocale/skills/artifacts',
        component: SkillView,
        props: true,
        meta: { skillText: true, skillKind: 'artifacts' },
      },
      { path: '/:page(.*)', component: { render: () => null } },
    ],
  })
})

afterEach(unmountAll)

const open = async (path: string): Promise<void> => {
  await router.push(path)
  const scrollChain = { install: (app: App) => void app.directive('scroll-chain', vScrollChain) }
  page = mountInPage(
    { render: () => h(RouterView) },
    createPinia(),
    router,
    createHead(),
    scrollChain,
  )
  await nextTick()
}
const press = async (selector: string, index = 0): Promise<void> => {
  page.querySelectorAll<HTMLElement>(selector)[index]!.click()
  await nextTick()
}
// Writing the address takes a navigation, which ends a few ticks later.
const settled = (): Promise<void> => new Promise((resolve) => setTimeout(resolve))
const count = (selector: string): number => page.querySelectorAll(selector).length

const PAGE_FILTER = '.skills-reader button.skill-chip'
const ICONS = '.kind-panel .seasonal-cell'
const ENTRIES = '.skills-reader section.item'

// Guards a bug that happened: the chip stayed on, and was written into the address
// that Back went to.
it('shows on Back and Forward what the address says', async () => {
  await open(ARTIFACTS)
  const all = count(ENTRIES)
  await press(ICONS)
  await settled()
  await press(PAGE_FILTER)
  await settled()
  const left = count(ENTRIES)
  expect(left).toBeLessThan(all)

  router.back()
  await settled()
  await settled()
  expect(count(ENTRIES)).toBe(all)
  expect(router.currentRoute.value.fullPath).toBe(ARTIFACTS)

  router.forward()
  await settled()
  await settled()
  expect(count(ENTRIES)).toBe(left)
})

// Guards a bug that happened: the write of the chip into the address called the
// opening of the other page off.
it('opens the page picked last, whatever is pressed while pages load', async () => {
  await open(ARTIFACTS)
  const loads = new Map<string, () => void>()
  router.beforeEach((to) => {
    if (to.name === 'skill')
      return new Promise((resolve) => loads.set(to.path, () => resolve(true)))
  })
  await press(PAGE_FILTER)
  await settled()
  const link = router.currentRoute.value.fullPath
  void router.push('/en/skill/nara')
  await settled()
  void router.push('/en/skill/valen')
  await settled()

  loads.get('/en/skill/nara')!()
  await settled()
  expect(router.currentRoute.value.fullPath).toBe(link)
  expect(count(`${PAGE_FILTER}.is-active`)).toBe(1)

  await press(PAGE_FILTER, 1)
  await settled()
  loads.get('/en/skill/valen')!()
  await settled()
  expect(router.currentRoute.value.fullPath).toBe('/en/skill/valen')
})
