import { describe, expect, it } from 'vitest'

import { readPlate } from '@/lib/import/card/plate'
import type { RgbaImage } from '@/lib/import/core/types'
import { CARD_STARS as ROW } from '@/lib/import/screens/roster/layout'
import { createImage, fillRect } from '../../../fixtures/image'

type Rgb = [number, number, number]

const BOX = { x: 20, y: 20, w: 74, h: 107 }
const ART: Rgb = [40, 200, 90]

// A plate with no frame: its colour, and that of its lower edge and its foot.
const plate = (colour: Rgb, edge: Rgb, foot = edge): RgbaImage => {
  const shot = createImage(120, 150)
  fillRect(shot, 0, 0, shot.width, shot.height, [236, 231, 220])
  fillRect(shot, BOX.x + 7, BOX.y + 10, 61, 87, colour)
  fillRect(shot, BOX.x + 63, BOX.y + 53, 5, 44, edge)
  fillRect(shot, BOX.x + 7, BOX.y + 90, 61, 7, foot)
  return shot
}
const epic = (): RgbaImage => plate([211, 131, 58], [243, 203, 108])

// A Mythic+ card's frame, plate and foot, with a row of `stars`.
const mythicPlus = (stars: number): RgbaImage => {
  const shot = createImage(120, 150)
  fillRect(shot, BOX.x + 7, BOX.y + 10, 61, 87, [185, 158, 185])
  fillRect(shot, BOX.x + 7, BOX.y + 10, 15, 6, [239, 235, 242])
  fillRect(shot, BOX.x + 46, BOX.y + 10, 12, 6, [221, 162, 92])
  fillRect(shot, BOX.x + 59, BOX.y + 10, 9, 9, [110, 80, 126])
  fillRect(shot, BOX.x + 24, BOX.y + 90, 44, 7, [194, 190, 192])
  const centre = BOX.x + BOX.w / 2 - ROW.left
  const top = BOX.y + Math.round(BOX.h / 2) - ROW.above
  fillRect(shot, BOX.x + 7, top - 2, 55, 12, [70, 60, 50])
  for (let k = 0; k < stars; k++) {
    const x = Math.round(centre + (k - (stars - 1) / 2) * ROW.pitch)
    fillRect(shot, x - 3, top + 1, 7, 5, [225, 240, 250])
  }
  return shot
}

describe('readPlate', () => {
  it('settles a tier by the spots art leaves in view, placed up to two pixels off', () => {
    const shot = epic()
    fillRect(shot, BOX.x + 46, BOX.y + 10, 12, 8, ART)
    fillRect(shot, BOX.x + 28, BOX.y + 90, 24, 7, ART)
    for (const d of [-2, 0, 2])
      expect(readPlate(shot, { ...BOX, x: BOX.x + d, y: BOX.y + d }, ROW)).toEqual({
        level: -7,
        sure: true,
      })
  })

  it('leaves a tier in doubt when art hides most of its spots', () => {
    const shot = epic()
    fillRect(shot, BOX.x + 7, BOX.y + 53, 61, 44, ART)
    expect(readPlate(shot, BOX, ROW)).toEqual({ level: -7, sure: false })
  })

  it('offers a tier few cards of have been seen, without settling it', () => {
    const shot = plate([178, 60, 60], [196, 101, 91], [200, 150, 145])
    expect(readPlate(shot, BOX, ROW)).toEqual({ level: -5, sure: false })
  })

  it('settles Mythic+ and Supreme only with their star row', () => {
    expect(readPlate(mythicPlus(2), BOX, ROW)).toMatchObject({
      level: -2,
      sure: true,
      stars: { level: -4, sure: true },
    })
    // Mythic+ holds three stars at most.
    expect(readPlate(mythicPlus(4), BOX, ROW).sure).toBe(false)
    expect(readPlate(mythicPlus(0), BOX, ROW)).toMatchObject({ level: -2, sure: false })
  })

  // Found on a small, compressed hero list: pale art beside a row surely counted as more
  // of its stars. A star is blue.
  it('leaves a row in doubt when pale art counts as a star', () => {
    const shot = mythicPlus(2)
    const x = Math.round(BOX.x + BOX.w / 2 - ROW.left + ROW.pitch * 1.5)
    const top = BOX.y + Math.round(BOX.h / 2) - ROW.above
    fillRect(shot, x - 3, top + 1, 7, 5, [250, 240, 225])
    expect(readPlate(shot, { ...BOX, x: BOX.x + ROW.pitch / 2 }, ROW)).toMatchObject({
      sure: false,
    })
  })
})
