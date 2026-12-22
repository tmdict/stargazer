import { describe, expect, it } from 'vitest'

import type { RgbaImage } from '@/lib/import/core/types'
import { CANONICAL_WIDTH, TABS } from '@/lib/import/screens/result/layout'
import { framePanel } from '@/lib/import/screens/result/panel'
import { findTabs } from '@/lib/import/screens/result/strip'
import { createImage, fillRect } from '../../../../fixtures/image'

const ORANGE: [number, number, number] = [225, 147, 90]
const BLUE: [number, number, number] = [124, 148, 188]

// A dark capture with the two tabs at `left`, `width` wide, a panel apart.
const capture = (
  w: number,
  h: number,
  left: number,
  width: number,
  rise = width * 5,
): RgbaImage => {
  const img = createImage(w, h)
  fillRect(img, 0, 0, w, h, [60, 55, 50])
  fillRect(img, left, 400, width, width / 2, ORANGE)
  fillRect(img, left, 400 + rise, width, width / 2, BLUE)
  return img
}

describe('framePanel', () => {
  it('scales and shifts a loose crop so its tabs stand where the layout has them', () => {
    // A desktop window with wide margins: the panel at 1.5 times the layout.
    const { image, tabs } = framePanel(capture(2400, 2000, 600, Math.round(TABS.width * 1.5)))
    expect(image.width).toBe(CANONICAL_WIDTH)
    expect(Math.abs(image.height - 2000 / 1.5)).toBeLessThanOrEqual(1)
    const framed = findTabs(image)!
    expect(Math.abs(framed.left - TABS.left)).toBeLessThanOrEqual(1)
    expect(Math.abs(framed.width - TABS.width)).toBeLessThanOrEqual(1)
    expect(tabs!.ally.top).toBe(Math.round(400 / 1.5))
  })

  // The game draws a tab's sides a third of a pixel apart from one day to another, which
  // by the width alone put the last card over a pixel off.
  it('scales by the distance between the tabs where their width is a little off', () => {
    for (const width of [147, 149]) {
      const { image } = framePanel(capture(1300, 1800, 60, width, Math.round(TABS.rise)))
      expect(image.height).toBe(1800)
    }
  })

  it('takes a crop whose tab touches its left edge as starting at the panel', () => {
    const { image, tabs } = framePanel(capture(1300, 1800, 0, 160))
    expect(image.height).toBe(Math.round((1800 * CANONICAL_WIDTH) / 1300))
    expect(findTabs(image)!.left).toBe(0)
    expect(tabs!.ally.top).toBe(Math.round((400 * CANONICAL_WIDTH) / 1300))
  })
})
