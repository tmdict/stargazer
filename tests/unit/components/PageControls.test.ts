// @vitest-environment jsdom
import { defineComponent, h, nextTick, ref } from 'vue'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import PageControls from '@/components/ui/PageControls.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import { mountInPage, unmountAll } from '../fixtures/mount'

const screen = {
  phone: false,
  listeners: new Set<() => void>(),
  async turn(phone: boolean) {
    this.phone = phone
    this.listeners.forEach((listener) => listener())
    await settled()
  },
}

// The rows' elements and the menu's contents are read after a render each.
const settled = async (): Promise<void> => {
  for (let i = 0; i < 4; i++) await nextTick()
}

beforeEach(() => {
  screen.phone = false
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return screen.phone
    },
    addEventListener: (_: string, listener: () => void) => screen.listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => screen.listeners.delete(listener),
  }))
})

afterEach(() => {
  unmountAll()
  vi.unstubAllGlobals()
})

describe('PageControls', () => {
  // Turning a phone lost an open screenshot import and its answers.
  it('moves a control between the layouts without building it again', async () => {
    const Field = defineComponent({ render: () => h('input') })
    const host = mountInPage(
      () => h(PageControls, () => h(PageControlsItem, { place: 'top' }, () => h(Field))),
      createPinia(),
    )
    const field = host.querySelector('input')!
    field.value = 'half typed'

    await screen.turn(true)
    expect(host.querySelector('.place input')).toBe(field)
    await screen.turn(false)
    expect(host.querySelector('.place')).toBeNull()
    expect(host.querySelector('input')).toBe(field)
  })

  // The map editor, which takes its actions away, left the button over nothing.
  it('shows the "more" button only while its menu holds a control', async () => {
    const action = ref(false)
    const host = mountInPage(
      () =>
        h(PageControls, () =>
          h(PageControlsItem, { place: 'more' }, () => (action.value ? h('button') : null)),
        ),
      createPinia(),
    )
    await screen.turn(true)
    const shown = (): boolean =>
      host.querySelector<HTMLElement>('.top-row > .dropdown')!.style.display !== 'none'
    expect(shown()).toBe(false)
    action.value = true
    await settled()
    expect(shown()).toBe(true)
  })
})
