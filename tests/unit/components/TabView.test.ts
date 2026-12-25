// @vitest-environment jsdom
import { h, nextTick, ref } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, expect, it } from 'vitest'

import type { TabItem } from '@/components/ui/TabList.vue'
import TabView from '@/components/ui/TabView.vue'
import { mountInPage, unmountAll } from '../fixtures/mount'

afterEach(unmountAll)

const TABS = [
  {
    key: 'duel',
    label: 'Duel',
    secondary: [
      { key: 'units', label: 'Units' },
      { key: 'items', label: 'Items' },
    ],
  },
  {
    key: 'arena',
    label: 'Arena',
    secondary: [
      { key: 'heroes', label: 'Heroes' },
      { key: 'charms', label: 'Charms' },
    ],
  },
]

const mount = (open: Record<string, string>, tabs: TabItem[] = TABS) => {
  const active = ref('duel')
  const secondary = ref(open)
  const page = {
    render: () =>
      h(
        TabView,
        {
          tabs,
          modelValue: active.value,
          'onUpdate:modelValue': (key: string) => (active.value = key),
          secondary: secondary.value,
          'onUpdate:secondary': (next: Record<string, string>) => (secondary.value = next),
        },
        { default: () => null },
      ),
  }
  const routes = [{ path: '/:any(.*)*', component: page }]
  mountInPage(page, createRouter({ history: createMemoryHistory(), routes }))
  return { active, secondary }
}

const openSecondary = (): string | undefined =>
  document.querySelector('.tab-secondary [aria-selected="true"]')?.textContent?.trim()

const press = async (label: string): Promise<void> => {
  const tab = [...document.querySelectorAll<HTMLElement>('[role="tab"]')].find(
    (el) => el.textContent?.trim() === label,
  )
  tab?.click()
  await nextTick()
}

it("opens a tab's first secondary tab, in the strip and in the host's model, when the host names none or one the tab lacks", async () => {
  const { secondary } = mount({})
  await nextTick()
  expect(openSecondary()).toBe('Units')
  expect(secondary.value).toEqual({ duel: 'units' })

  secondary.value = { duel: 'gone' }
  await nextTick()
  expect(openSecondary()).toBe('Units')
  expect(secondary.value).toEqual({ duel: 'units' })
})

it('opens a secondary tab at the top of the content, and keeps the scroll when the main tab changes', async () => {
  mount({})
  const content = document.querySelector<HTMLElement>('.tab-content')!

  content.scrollTop = 120
  await press('Arena')
  expect(content.scrollTop).toBe(120)

  await press('Charms')
  expect(content.scrollTop).toBe(0)
})

// Guards a bug: a step through history can change the main tab and its
// secondary tab together, which left the new one scrolled part-way down.
it('opens a secondary tab at the top when it changes together with the main tab', async () => {
  const { active, secondary } = mount({})
  const content = document.querySelector<HTMLElement>('.tab-content')!
  await press('Arena')
  await press('Duel')

  content.scrollTop = 120
  secondary.value = { ...secondary.value, arena: 'charms' }
  active.value = 'arena'
  await nextTick()
  expect(content.scrollTop).toBe(0)
})

it('keeps the open secondary tab of each tab apart', async () => {
  const { secondary } = mount({})
  await press('Items')
  expect(secondary.value).toEqual({ duel: 'items' })

  await press('Arena')
  await press('Charms')
  expect(secondary.value).toEqual({ duel: 'items', arena: 'charms' })

  await press('Duel')
  expect(openSecondary()).toBe('Items')
})

it('goes along the tabs with the arrow keys, opening each, and round from the first to the last', async () => {
  const { active } = mount({})
  const tab = document.querySelector<HTMLElement>('[role="tab"]')!
  const press = async (key: string): Promise<(string | undefined)[]> => {
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    await nextTick()
    return [active.value, document.activeElement?.textContent?.trim()]
  }

  tab.focus()
  expect(await press('ArrowLeft')).toEqual(['arena', 'Arena'])
  expect(await press('ArrowRight')).toEqual(['duel', 'Duel'])
})

it('passes over a tab that links to another page with the arrow keys', async () => {
  const link = { key: 'elsewhere', label: 'Elsewhere', to: '/elsewhere' }
  const { active } = mount({}, [TABS[0]!, link, TABS[1]!])

  document.querySelector<HTMLElement>('[role="tab"]')!.focus()
  document.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
  )
  await nextTick()
  expect(active.value).toBe('arena')
})
