import type { RgbaImage } from '@/lib/import/core/types'
import { BOARD_HEXES, hexCorners } from '@/lib/import/screens/formation/board'
import type { BoardFit } from '@/lib/import/screens/formation/types'
import { createImage } from './image'

// A formation board as the game draws it: dark tiles with faint edges inside a
// light outline, through the camera at `fit`.
export function drawBoard(width: number, height: number, fit: BoardFit): RgbaImage {
  const img = createImage(width, height)
  const paint = (x: number, y: number, level: number): void => {
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        const px = Math.round(x) + dx
        const py = Math.round(y) + dy
        if (px < 0 || py < 0 || px >= width || py >= height) continue
        const i = (py * width + px) * 4
        img.data.fill(level, i, i + 3)
      }
    }
  }
  for (let i = 0; i < img.data.length; i += 4) {
    img.data.fill(70, i, i + 3)
    img.data[i + 3] = 255
  }
  const edges = new Map<
    string,
    { a: { x: number; y: number }; b: { x: number; y: number }; n: number }
  >()
  for (const hex of BOARD_HEXES) {
    const corners = hexCorners(fit, hex)
    corners.forEach((a, k) => {
      const b = corners[(k + 1) % 6]!
      const key = `${Math.round(a.x + b.x)},${Math.round(a.y + b.y)}`
      const edge = edges.get(key)
      edges.set(key, { a, b, n: (edge?.n ?? 0) + 1 })
    })
  }
  for (const { a, b, n } of edges.values()) {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2)
    for (let s = 0; s <= steps; s++) {
      paint(a.x + ((b.x - a.x) * s) / steps, a.y + ((b.y - a.y) * s) / steps, n === 1 ? 220 : 95)
    }
  }
  return img
}
