import { describe, expect, it } from 'vitest'

import { crestLevel, prepareFrameRefs, readTopEdge } from '@/lib/import/card/frames'
import type { RgbaImage } from '@/lib/import/core/types'
import { createImage, fillRect } from '../../../fixtures/image'

describe('crestLevel', () => {
  it('takes P4, then P1, then a crown, each step sure only clear of its cut', () => {
    const plain = { p2: 40, p3: 40, p1Tint: 30, p4Tint: 30 }
    expect(crestLevel(plain)).toEqual({ level: 0, sure: true })
    expect(crestLevel({ ...plain, p2: 10, p3: 15 })).toEqual({ level: 2, sure: true })
    expect(crestLevel({ ...plain, p2: 10, p3: 8 })).toEqual({ level: 3, sure: false })
    expect(crestLevel({ ...plain, p2: 23 })).toEqual({ level: 2, sure: false })
    expect(crestLevel({ ...plain, p1Tint: -20, p2: 10 })).toEqual({ level: 1, sure: true })
    expect(crestLevel({ ...plain, p4Tint: -1, p1Tint: -20 })).toEqual({ level: 4, sure: false })
  })
})

describe('readTopEdge', () => {
  type Rgb = [number, number, number]
  const BROWN: Rgb = [150, 90, 50]
  const PURPLE: Rgb = [140, 60, 190]
  const GOLD: Rgb = [230, 180, 60]
  const RED: Rgb = [200, 50, 60]
  // A frame at the templates' size: a brown border whose top middle is painted in
  // `edge`, with a crown of the same paint above the border where there is one.
  const frame = (edge: Rgb, crown = false): RgbaImage => {
    const image = createImage(280, 404)
    fillRect(image, 0, 20, 280, 384, BROWN)
    fillRect(image, 60, 20, 160, 20, edge)
    if (crown) fillRect(image, 110, 0, 60, 20, edge)
    // The art's place is see-through.
    for (let y = 60; y < 370; y++)
      for (let x = 30; x < 250; x++) image.data[(y * 280 + x) * 4 + 3] = 0
    for (let y = 0; y < 20; y++)
      for (let x = 0; x < 280; x++)
        if (!crown || x < 110 || x >= 170) image.data[(y * 280 + x) * 4 + 3] = 0
    return image
  }
  const images = [frame(BROWN), frame(PURPLE), frame(GOLD, true), frame(RED, true)]
  const refs = prepareFrameRefs(images)
  const box = { x: 20, y: 20, w: refs[1]!.image.width, h: refs[1]!.image.height }

  // A card in the frame of `level`, its colours faded towards the ground by `fade`.
  const shotOf = (level: number, fade = 0): RgbaImage => {
    const shot = createImage(120, 160)
    fillRect(shot, 0, 0, 120, 160, [70, 70, 70])
    const template = refs.find((r) => r.level === level && r.image.width === box.w)!.image
    for (let y = 0; y < box.h; y++) {
      for (let x = 0; x < box.w; x++) {
        const i = (y * box.w + x) * 4
        if (template.data[i + 3]! < 200) continue
        const at = ((box.y + y) * shot.width + box.x + x) * 4
        for (let c = 0; c < 3; c++)
          shot.data[at + c] = template.data[i + c]! * (1 - fade) + 70 * fade
      }
    }
    return shot
  }

  it('names each level from the paint of its top edge, faded or not', () => {
    for (const level of [0, 1, 2, 3])
      for (const fade of [0, 0.2]) {
        expect(readTopEdge(shotOf(level, fade), refs, box)).toMatchObject({ level })
      }
  })

  // The card above hangs its gold lower gem where a P2 or P3 crown stands.
  it('does not take the gem of the card above for a crown', () => {
    const shot = shotOf(0)
    fillRect(shot, box.x + 29, box.y - 6, 16, 10, GOLD)
    expect(readTopEdge(shot, refs, box)).toMatchObject({ level: 0 })
  })
})
