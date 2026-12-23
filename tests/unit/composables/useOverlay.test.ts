// @vitest-environment jsdom
import { nextTick, ref } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'

import { useOverlay } from '@/composables/useOverlay'
import { runInSetup, unmountAll } from '../fixtures/mount'

// A window with a popup opened from inside it, drawn outside the window as a
// teleported popup is.
const openBoth = () =>
  runInSetup(() => {
    const surface = (modal: boolean) => {
      const el = document.createElement('div')
      document.body.append(el)
      const isOpen = ref(true)
      useOverlay({ elementRef: ref(el), isOpen, onClose: () => (isOpen.value = false), modal })
      return { isOpen }
    }
    return { window: surface(true), popup: surface(false) }
  })

const click = async (el: Element): Promise<void> => {
  el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
  await nextTick()
}

afterEach(() => {
  unmountAll()
  document.body.replaceChildren()
})

// Bug: one Escape, or one click beside the window, closed a level picker or a
// dropdown together with the import under it.
describe('useOverlay with a popup over a window', () => {
  it('closes the popup alone on Escape, and the window on the next one', async () => {
    const { window, popup } = openBoth()
    const escape = async (): Promise<void> => {
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await nextTick()
    }

    await escape()
    expect([popup.isOpen.value, window.isOpen.value]).toEqual([false, true])
    await escape()
    expect(window.isOpen.value).toBe(false)
  })

  it('closes the popup alone on a click beside both, and the window on the next one', async () => {
    const { window, popup } = openBoth()

    await click(document.body)
    expect([popup.isOpen.value, window.isOpen.value]).toEqual([false, true])
    await click(document.body)
    expect(window.isOpen.value).toBe(false)
  })
})
