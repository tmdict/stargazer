import { describe, expect, it } from 'vitest'

import { resample } from '@/lib/import/core/image'
import { STRIP } from '@/lib/import/screens/result/layout'
import { findTabs, readStrip, readTab } from '@/lib/import/screens/result/strip'
import { Team } from '@/lib/types/team'
import { createImage, fillRect } from '../../../../fixtures/image'

const W = 1150
const H = 1660

const fill = (img: ReturnType<typeof createImage>, rgb: [number, number, number]) =>
  fillRect(img, 0, 0, img.width, img.height, rgb)

const disc = (
  img: ReturnType<typeof createImage>,
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  rgb: [number, number, number],
) => {
  for (let y = Math.floor(cy - r1); y <= cy + r1; y++) {
    for (let x = Math.floor(cx - r1); x <= cx + r1; x++) {
      if (x < 0 || y < 0 || x >= img.width || y >= img.height) continue
      const d = Math.hypot(x - cx, y - cy)
      if (d < r0 || d > r1) continue
      const i = (y * img.width + x) * 4
      img.data[i] = rgb[0]
      img.data[i + 1] = rgb[1]
      img.data[i + 2] = rgb[2]
    }
  }
}

describe('readStrip', () => {
  it('finds the ringed circle and reads the badges', () => {
    const shot = createImage(W, H)
    fill(shot, [60, 55, 50])
    const pitch = STRIP.pitch * W
    const radius = pitch * STRIP.radius
    const cy = 1600
    const first = STRIP.centre * W - 2 * pitch
    const results = [Team.ALLY, Team.ENEMY, Team.ALLY, Team.ALLY, Team.ENEMY]
    results.forEach((who, i) => {
      const cx = first + i * pitch
      disc(shot, cx, cy, 0, radius, [245, 238, 225])
      if (i === 2) disc(shot, cx, cy, radius * 0.9, radius * 1.02, [60, 190, 80])
      disc(
        shot,
        cx + radius * 0.72,
        cy + radius * 0.72,
        0,
        radius * 0.3,
        who === Team.ALLY ? [235, 130, 60] : [60, 110, 200],
      )
    })
    const reading = readStrip(shot, 1500)!
    expect(reading.mapCount).toBe(5)
    expect(reading.mapIndex).toBe(2)
    expect(reading.mapResults).toEqual(results)
  })

  it('tells a three-circle strip by its missing outer discs', () => {
    const shot = createImage(W, H)
    fill(shot, [60, 55, 50])
    const pitch = STRIP.pitch * W
    const radius = pitch * STRIP.radius
    const cy = 1600
    const first = STRIP.centre * W - pitch
    for (let i = 0; i < 3; i++) {
      const cx = first + i * pitch
      disc(shot, cx, cy, 0, radius, [245, 238, 225])
      if (i === 0) disc(shot, cx, cy, radius * 0.9, radius * 1.02, [60, 190, 80])
      disc(shot, cx + radius * 0.72, cy + radius * 0.72, 0, radius * 0.3, [235, 130, 60])
    }
    const reading = readStrip(shot, 1500)!
    expect(reading.mapCount).toBe(3)
    expect(reading.mapIndex).toBe(0)
    expect(reading.mapResults).toEqual([Team.ALLY, Team.ALLY, Team.ALLY])
  })

  it('reports nothing when there is no ring', () => {
    const shot = createImage(W, H)
    fill(shot, [60, 55, 50])
    expect(readStrip(shot, 1500)).toBeNull()
  })
})

describe('readTab', () => {
  it('reads orange as the left player and blue as the right', () => {
    const shot = createImage(300, 300)
    fill(shot, [232, 140, 70])
    expect(readTab(shot, 60, 100)).toBe(Team.ALLY)
    fill(shot, [95, 125, 190])
    expect(readTab(shot, 60, 100)).toBe(Team.ENEMY)
    fill(shot, [120, 120, 120])
    expect(readTab(shot, 60, 100)).toBeNull()
  })
})

describe('findTabs', () => {
  const block = (
    img: ReturnType<typeof createImage>,
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    rgb: [number, number, number],
  ) => {
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = (y * img.width + x) * 4
        img.data[i] = rgb[0]
        img.data[i + 1] = rgb[1]
        img.data[i + 2] = rgb[2]
      }
    }
  }
  const orange: [number, number, number] = [225, 147, 90]
  const blue: [number, number, number] = [124, 148, 188]

  it('finds the ally and enemy tabs and reads their colours', () => {
    const shot = createImage(W, H)
    fill(shot, [60, 55, 50])
    block(shot, 0, W, 20, 120, orange) // the header bar spans the width: not a tab
    block(shot, 15, 165, 160, 230, orange)
    block(shot, 15, 165, 870, 940, blue)
    block(shot, 0, W, 760, 800, orange) // the summary bar spans the width: not a tab
    expect(findTabs(shot)).toEqual({
      ally: { top: 160, bottom: 229, colour: Team.ALLY },
      enemy: { top: 870, bottom: 939, colour: Team.ENEMY },
      left: 15,
      width: 150,
      rise: 710,
    })
    expect(findTabs(createImage(W, H))).toBeNull()
  })

  it('finds the tabs of a panel at another scale and offset', () => {
    const shot = createImage(1600, 2400)
    fill(shot, [60, 55, 50])
    block(shot, 300, 400, 500, 550, blue)
    block(shot, 300, 400, 1000, 1050, orange)
    // Card frames: narrower runs of the same shape, a panel apart.
    block(shot, 320, 370, 600, 625, orange)
    block(shot, 320, 370, 1100, 1125, orange)
    expect(findTabs(shot)).toEqual({
      ally: { top: 500, bottom: 549, colour: Team.ENEMY },
      enemy: { top: 1000, bottom: 1049, colour: Team.ALLY },
      left: 300,
      width: 100,
      rise: 500,
    })
  })

  it('measures the tabs alike on a shrunk copy, whose soft edges are not their colour', () => {
    const shot = createImage(1150, 1660)
    fill(shot, [60, 55, 50])
    block(shot, 20, 170, 160, 230, orange)
    block(shot, 20, 170, 870, 940, blue)
    const small = resample(shot, { x: 0, y: 0, w: 1150, h: 1660 }, 600, 866)
    const { left, width } = findTabs(small)!
    expect((left * 1150) / 600).toBeCloseTo(20, 0)
    expect((width * 1150) / 600 / 150).toBeCloseTo(1, 2)
  })

  // Found on a cropped screenshot: a paler strip inside a tab the shot's left side cuts
  // through was measured as its edge, and the panel was framed from there.
  it('puts the left edge of a cut tab at the side of the shot', () => {
    const shot = createImage(W, H)
    fill(shot, [60, 55, 50])
    for (const [y, colour, pale] of [
      [160, orange, [235, 180, 135]],
      [870, blue, [155, 175, 210]],
    ] as const) {
      block(shot, 0, 135, y, y + 70, [...colour])
      block(shot, 0, 3, y, y + 70, [...pale])
    }
    expect(findTabs(shot)).toMatchObject({ left: 0, width: 135 })
  })
})
