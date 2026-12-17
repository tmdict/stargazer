// @vitest-environment jsdom
import { ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useDropdown } from '@/composables/useDropdown'
import { runInSetup, unmountAll } from '../fixtures/mount'

const hoverDropdown = () =>
  runInSetup(() => useDropdown({ rootRef: ref(document.createElement('div')), hover: true }))

beforeEach(() => vi.useFakeTimers())

afterEach(() => {
  unmountAll()
  vi.useRealTimers()
})

describe('useDropdown hover', () => {
  it('opens once the pointer has stayed, and not for one passing over', () => {
    const menu = hoverDropdown()

    menu.onMouseEnter()
    vi.advanceTimersByTime(100)
    menu.onMouseLeave()
    vi.advanceTimersByTime(500)
    expect(menu.open.value).toBe(false)

    menu.onMouseEnter()
    vi.advanceTimersByTime(150)
    expect(menu.open.value).toBe(true)
  })

  // Leaving a closed dropdown started its close timer, which then cancelled
  // the wait of a pointer that came straight back.
  it('opens for a pointer that slips off and comes straight back', () => {
    const menu = hoverDropdown()
    menu.onMouseEnter()
    vi.advanceTimersByTime(60)
    menu.onMouseLeave()
    vi.advanceTimersByTime(50)

    menu.onMouseEnter()
    vi.advanceTimersByTime(500)
    expect(menu.open.value).toBe(true)
  })
})
