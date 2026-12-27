// @vitest-environment jsdom
import { nextTick } from 'vue'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import { createPinia } from 'pinia'
import { createHead } from '@unhead/vue/client'
import { afterEach, beforeEach, expect, it } from 'vitest'

import GuideMechanicsView from '@/views/GuideMechanicsView.vue'
import { HONOR_DUEL_IN_PACK } from '@/lib/hd/pack'
import { mountInPage, unmountAll } from '../fixtures/mount'

let page: HTMLElement
let router: Router

beforeEach(async () => {
  window.scrollTo = () => {}
  router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:page(.*)', component: { render: () => null } }],
  })
  await router.push('/guide/mechanics')
  page = mountInPage(GuideMechanicsView, createPinia(), router, createHead())
  await nextTick()
})

afterEach(unmountAll)

const field = (): HTMLInputElement => page.querySelector('input')!
const search = async (text: string): Promise<void> => {
  field().value = text
  field().dispatchEvent(new Event('input'))
  await nextTick()
}

// Guards a bug that happened: Energy Nexus, found by its name, took the place of
// every hero with an energy mechanic.
it.runIf(HONOR_DUEL_IN_PACK)(
  'shows the heroes of a mechanic a search finds beside the item whose name starts with its word',
  async () => {
    await search('energy')
    const shelves = [...page.querySelectorAll('.shelf h2')].map((el) => el.firstChild?.textContent)
    expect(shelves.map((name) => name?.trim())).toEqual(['Heroes', 'Honor Duel'])
  },
)

// Guards a bug that happened: the search before a link hid what the link is for.
it('clears the search when a link picks a mechanic', async () => {
  await search('evie')
  await router.push('/guide/mechanics?tag=haste')
  await nextTick()
  expect(field().value).toBe('')
})
