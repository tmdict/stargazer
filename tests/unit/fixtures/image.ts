import type { RgbaImage } from '@/lib/import/core/types'

// A blank, fully transparent picture for the import readers to draw on.
export const createImage = (width: number, height: number): RgbaImage => ({
  width,
  height,
  data: new Uint8ClampedArray(width * height * 4),
})

// Paints an opaque rectangle, cut off at the picture's edges.
export const fillRect = (
  img: RgbaImage,
  x: number,
  y: number,
  w: number,
  h: number,
  rgb: readonly number[],
): void => {
  for (let py = Math.max(0, y); py < Math.min(img.height, y + h); py++) {
    for (let px = Math.max(0, x); px < Math.min(img.width, x + w); px++) {
      img.data.set([rgb[0]!, rgb[1]!, rgb[2]!, 255], (py * img.width + px) * 4)
    }
  }
}
