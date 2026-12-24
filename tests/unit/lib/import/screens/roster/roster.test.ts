import { describe, expect, it } from 'vitest'

import { FRAME_NAMES, prepareFrameRefs } from '@/lib/import/card/frames'
import { buildHeroTable } from '@/lib/import/card/heroes'
import type { RgbaImage } from '@/lib/import/core/types'
import { fitComb } from '@/lib/import/screens/roster/comb'
import { isRosterScreen, readRoster } from '@/lib/import/screens/roster/roster'
import { createImage, fillRect } from '../../../../fixtures/image'

const CREAM = [235, 230, 220] as const
const CARD = [90, 60, 40] as const
const ASPECT = 404 / 280

// The Resonating Hall drawn plainly: a cream ground, the five Hands of Resonance at a
// pitch of their own, and a grid of six columns whose last slot of the second row is
// empty and whose fourth row runs off the bottom of the shot (its cards' tops at 330
// and their frame boxes' at about 325). `header` draws the grid's title ending at that
// height, `cover` the header's ground over the first row's cards down to that height,
// `pill` the filter button over the second row's fifth card, `joined` closer rows, that
// many of them with nothing below, and `down` everything that much lower.
function drawRoster({
  header,
  cover,
  pill = false,
  joined = 0,
  down = 0,
  ground = CREAM,
}: {
  header?: number
  cover?: number
  pill?: boolean
  joined?: number
  down?: number
  ground?: readonly [number, number, number]
} = {}): RgbaImage {
  const img = createImage(640, 830 + down)
  fillRect(img, 0, 0, 640, 830 + down, ground)
  for (let k = 0; k < 5; k++)
    fillRect(img, 25 + 120 * k, 120 + down, 110, Math.round(110 * ASPECT), CARD)
  const height = Math.round(92 * ASPECT)
  const pitch = joined ? 136 : 145
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      if (row === 1 && col === 5) continue
      const h = row < joined ? pitch : height
      fillRect(img, 24 + 100 * col, 330 + down + pitch * row, 92, h, CARD)
    }
  }
  if (cover !== undefined) fillRect(img, 0, 330, 640, cover - 330, CREAM)
  if (header !== undefined) fillRect(img, 24, header - 10, 180, 10, CARD)
  if (pill) fillRect(img, 430, 540, 70, 40, [255, 255, 255])
  return img
}

const refs = {
  frames: prepareFrameRefs(FRAME_NAMES.map(() => createImage(280, 404))),
  heroes: buildHeroTable([{ characterId: 1, image: createImage(180, 248) }]),
}

describe('fitComb', () => {
  it('finds the columns from their gutters, an end gutter cut by the crop', () => {
    // Gutters 6 px wide every 40 px, the first one off the left edge: the columns'
    // centres are at 40k - 0.5.
    const profile = Float32Array.from({ length: 236 }, (_, x) => ((x + 23) % 40 < 6 ? 1 : 0))
    const comb = fitComb(profile, 6, [30, 50])!
    // A flat gutter fits any comb that keeps every gutter on it, so the centres hold
    // to within a gutter, and the comb is moved to the middles of its gutters.
    for (let k = 0; k < 6; k++) {
      expect(Math.abs(comb.phase + (k + 0.5) * comb.pitch - (40 * k - 0.5))).toBeLessThanOrEqual(6)
    }
    expect(Math.abs(comb.phase + 3 * comb.pitch - (40 * 3 - 20.5))).toBeLessThanOrEqual(1)
    expect(comb.card).toBeGreaterThan(30)
    expect(comb.card).toBeLessThan(38)
  })
})

describe('isRosterScreen', () => {
  // Found on small, compressed copies: the frames' colours bleed into the gutters, which
  // were then no longer cream, and no card was found.
  it('knows the ground by its brightness when compression tints it', () => {
    expect(isRosterScreen(drawRoster({ ground: [240, 225, 245] }))).toBe(true)
    expect(isRosterScreen(drawRoster({ ground: [170, 160, 175] }))).toBe(false)
  })
})

describe('readRoster', () => {
  it('places the Hands of Resonance and every grid slot by kind, and reads the whole cards', () => {
    const reading = readRoster(drawRoster(), refs)
    expect(Math.abs(reading.grid!.comb.pitch - 100)).toBeLessThan(2)
    const kinds = (row: number) =>
      reading.slots.filter((s) => !s.hands && s.row === row).map((s) => s.kind)
    expect(kinds(0)).toEqual(Array(6).fill('card'))
    expect(kinds(1)).toEqual([...Array(5).fill('card'), 'empty'])
    expect(kinds(2)).toEqual(Array(6).fill('card'))
    expect(kinds(3)).toEqual(Array(6).fill('clipped'))
    const hands = reading.slots.filter((s) => s.hands)
    hands.forEach((s, k) =>
      expect(Math.abs(s.box.x + s.box.w / 2 - (80 + 120 * k))).toBeLessThan(10),
    )
    // Whole cards are read, the rest are not; a card's box is in the screenshot's
    // pixels, over its slot, though the cards are read on a rescaled copy. The blank
    // templates leave the frame match free within its search, hence the slack.
    for (const slot of reading.slots) {
      expect(slot.cell !== null).toBe(slot.kind === 'card')
      if (!slot.cell) continue
      const centre = (r: { x: number; y: number; w: number; h: number }) => [
        r.x + r.w / 2,
        r.y + r.h / 2,
      ]
      const [cx, cy] = centre(slot.cell.box)
      const [sx, sy] = centre(slot.box)
      expect(Math.hypot(cx! - sx!, cy! - sy!)).toBeLessThan(0.25 * slot.box.w)
      expect(slot.cell.box.w / slot.box.w).toBeGreaterThan(0.8)
      expect(slot.cell.box.w / slot.box.w).toBeLessThan(1.25)
    }
    // A plain card with no frame is below S+; its plate, of no tier's colour, leaves
    // the tier in doubt.
    const card = reading.slots.find((s) => s.kind === 'card')!
    expect(card.frame).toEqual({ family: 'below', sure: true })
    expect(card.cell!.paragon.level).toBeLessThan(0)
    expect(card.cell!.paragon.sure).toBe(false)
  })

  // Found on small, compressed copies: with one row standing clear, the rows run together
  // above it were cut apart at a guessed pitch, and the first was dropped as a cut row.
  it('cuts rows that run together at the pitch the row below shows', () => {
    const { slots } = readRoster(drawRoster({ joined: 1 }), refs)
    const first = slots.filter((s) => !s.hands && s.row === 0)
    expect(first.map((s) => s.kind)).toEqual(Array(6).fill('card'))
    expect(Math.abs(first[0]!.box.y + first[0]!.box.h / 2 - (330 + 133 / 2))).toBeLessThan(5)
  })

  // Found in review: with no grid row standing clear, the search for the Hands' height
  // started between two pixel rows and saw cards everywhere.
  it('finds the Hands of Resonance above rows that all run together', () => {
    const { slots } = readRoster(drawRoster({ joined: 4, down: 200 }), refs)
    expect(slots.filter((s) => s.hands)).toHaveLength(5)
  })

  // Four screenshots read take about 3 s alone.
  it('reads a first row under the header until the header reaches its star rows, and skips a card under the filter button', () => {
    const kinds = (reading: ReturnType<typeof readRoster>, row: number) =>
      reading.slots.filter((s) => !s.hands && s.row === row).map((s) => s.kind)
    // The title right above the first row: the row runs up under the header's edge,
    // which leaves its star rows in view, and hides what tells the frames apart.
    const under = readRoster(drawRoster({ header: 322 }), refs)
    expect(kinds(under, 0)).toEqual(Array(6).fill('card'))
    const sure = (row: number) =>
      under.slots.filter((s) => !s.hands && s.row === row).map((s) => s.frame?.sure)
    expect(sure(0)).toEqual(Array(6).fill(false))
    expect(sure(2)).toEqual(Array(6).fill(true))
    // The header's ground over the cards' tops, down past their star rows.
    expect(kinds(readRoster(drawRoster({ header: 342, cover: 350 }), refs), 0)).toEqual(
      Array(6).fill('clipped'),
    )
    // The title clear of the row.
    expect(kinds(readRoster(drawRoster({ header: 298 }), refs), 0)).toEqual(Array(6).fill('card'))
    expect(kinds(readRoster(drawRoster({ pill: true }), refs), 1)).toEqual([
      ...Array(4).fill('card'),
      'clipped',
      'empty',
    ])
  })
})
