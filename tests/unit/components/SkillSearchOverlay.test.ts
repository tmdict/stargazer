// @vitest-environment jsdom
import { nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import SkillSearchOverlay from '@/components/search/SkillSearchOverlay.vue'
import { useSearchOverlay } from '@/composables/useSearchOverlay'
import { mountInPage, unmountAll } from '../fixtures/mount'

const { open, close, query } = useSearchOverlay()

beforeEach(async () => {
  vi.useFakeTimers()
  Element.prototype.scrollIntoView ??= () => {}
  Element.prototype.scrollTo ??= () => {}
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: { render: () => null } }],
  })
  await router.push('/')
  mountInPage(SkillSearchOverlay, createPinia(), router)
  open()
})

afterEach(() => {
  close()
  query.value = ''
  unmountAll()
  vi.useRealTimers()
})

const search = async (text: string): Promise<void> => {
  query.value = text
  await nextTick()
  vi.advanceTimersByTime(200)
  await nextTick()
}

const press = async (key: string): Promise<void> => {
  document
    .querySelector('.sso-input')!
    .dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  await nextTick()
}

const picked = (): string | undefined =>
  document.querySelector('[role="radio"][aria-checked="true"]')?.textContent?.trim().split(' ')[0]

// Two letters search names alone, which need no skill text to have arrived. These
// two start a hero and an artifact that every season has.
it('keeps the picked filter through a query its group has no result for, until the search closes', async () => {
  await search('co')
  expect(picked()).toBe('All')
  await press('ArrowUp')
  for (let i = 0; i < 5 && picked() !== 'Artifacts'; i++) await press('ArrowRight')
  expect(picked()).toBe('Artifacts')
  const narrowed = document.querySelectorAll('[role="option"]').length

  await search('contess')
  expect(picked()).not.toBe('Artifacts')
  expect(document.querySelectorAll('[role="option"]').length).toBeGreaterThan(0)

  await search('co')
  expect(picked()).toBe('Artifacts')
  expect(document.querySelectorAll('[role="option"]')).toHaveLength(narrowed)

  close()
  await nextTick()
  open()
  await nextTick()
  expect(picked()).toBe('All')
})
