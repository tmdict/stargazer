// @vitest-environment jsdom
import { h, nextTick, ref } from 'vue'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import BottomSheet from '@/components/ui/BottomSheet.vue'
import NamePopover from '@/components/ui/NamePopover.vue'
import PageControls from '@/components/ui/PageControls.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import { PAGE_BAR_PX } from '@/composables/useBottomSheet'
import { viewportHeight } from '@/utils/viewport'
import { mountInPage, unmountAll } from '../fixtures/mount'

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
})

afterEach(() => {
  unmountAll()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('BottomSheet', () => {
  // Opening the saved teams on an iPhone put the cursor in their search box,
  // which the sheet had just slid under the finger, and the keyboard came up.
  it('keeps the press that follows an opening tap from focusing a field', async () => {
    vi.useFakeTimers()
    const expanded = ref(false)
    const host = mountInPage(
      () => h(BottomSheet, { expanded: expanded.value }, () => h('input')),
      createPinia(),
    )
    await nextTick()
    const press = (): boolean =>
      host
        .querySelector('input')!
        .dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))

    vi.advanceTimersByTime(1000)
    expanded.value = true
    await nextTick()
    expect(press()).toBe(false)
    vi.advanceTimersByTime(1000)
    expect(press()).toBe(true)
  })

  // Closing the sheet closes its open menus. Closing every menu on the page took
  // the name box that Save had just opened from the bar.
  it("closes on a press of the page's bar and leaves open what the press opened", async () => {
    const expanded = ref(true)
    const naming = ref(false)
    const host = mountInPage(
      () => [
        h(PageControls, () =>
          h(PageControlsItem, { place: 'bar' }, () => [
            h('button', { class: 'save', onClick: () => (naming.value = true) }),
            h(NamePopover, {
              open: naming.value,
              'onUpdate:open': (open: boolean) => (naming.value = open),
              label: 'Name',
              name: '',
            }),
          ]),
        ),
        h(BottomSheet, {
          expanded: expanded.value,
          'onUpdate:expanded': (open: boolean) => (expanded.value = open),
        }),
      ],
      createPinia(),
    )
    await nextTick()
    await nextTick()
    host.querySelector<HTMLElement>('[data-page-bar] .save')!.click()
    await nextTick()
    await nextTick()
    expect({ sheet: expanded.value, naming: naming.value }).toEqual({ sheet: false, naming: true })
  })

  // Generate's second press, on the word "Confirm", left the sheet over the
  // boards: the press takes that word off the page before the sheet hears of it.
  it('closes on a press of the bar that takes away the label it landed on', async () => {
    const expanded = ref(true)
    const host = mountInPage(
      () => [
        h('div', { 'data-page-bar': '', innerHTML: '<button><span>Confirm</span></button>' }),
        h(BottomSheet, {
          expanded: expanded.value,
          'onUpdate:expanded': (open: boolean) => (expanded.value = open),
        }),
      ],
      createPinia(),
    )
    await nextTick()
    const label = host.querySelector<HTMLElement>('[data-page-bar] span')!
    label.addEventListener('click', () => label.remove())
    label.click()
    await nextTick()
    expect(expanded.value).toBe(false)
  })

  // The bar covers the first controls a closed sheet hides, and tabbing to them
  // left the focus out of sight behind it.
  it('opens when the keyboard focus goes behind the bar', async () => {
    const expanded = ref(false)
    const host = mountInPage(
      () =>
        h(
          BottomSheet,
          {
            overBar: true,
            expanded: expanded.value,
            'onUpdate:expanded': (open: boolean) => (expanded.value = open),
          },
          () => h('input'),
        ),
      createPinia(),
    )
    await nextTick()
    const field = host.querySelector('input')!
    field.getBoundingClientRect = () => new DOMRect(0, viewportHeight() - PAGE_BAR_PX - 10, 100, 30)
    field.focus()
    await nextTick()
    expect(expanded.value).toBe(true)
  })
})
