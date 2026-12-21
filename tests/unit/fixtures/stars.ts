import type { RgbaImage } from '@/lib/import/core/types'
import { CARD_STARS as ROW } from '@/lib/import/screens/result/layout'
import { createImage } from './image'

export type Rgb = [number, number, number]

// A dark frame box with a centred row of `count` bright stars where a result
// card puts its star row, roughly the size a frame match returns (74 × 100); one
// colour for every star, or one per star.
export const frameWithStars = (
  count: number,
  colour: Rgb | Rgb[],
): { shot: RgbaImage; box: { x: number; y: number; w: number; h: number } } => {
  const shot = createImage(120, 140)
  const box = { x: 20, y: 20, w: 74, h: 100 }
  for (let i = 0; i < shot.data.length; i += 4) {
    shot.data[i] = 70
    shot.data[i + 1] = 60
    shot.data[i + 2] = 50
    shot.data[i + 3] = 255
  }
  const startX = box.x + box.w / 2 - ROW.left - ((count - 1) / 2) * ROW.pitch
  for (let k = 0; k < count; k++) {
    const rgb = Array.isArray(colour[0]) ? (colour as Rgb[])[k]! : (colour as Rgb)
    const cx = Math.round(startX + k * ROW.pitch)
    const top = box.y + Math.round(box.h / 2) - ROW.above + 1
    for (let y = top; y < top + 5; y++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        const i = (y * shot.width + x) * 4
        shot.data[i] = rgb[0]
        shot.data[i + 1] = rgb[1]
        shot.data[i + 2] = rgb[2]
      }
    }
  }
  return { shot, box }
}
