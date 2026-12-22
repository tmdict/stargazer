/* The tier of a card below S+, from its plate and its stars. Mythic and lower tiers
 * have no frame: the card is a plate in the tier's colour (lilac Mythic, red
 * Legendary, orange Epic, purple Elite, blue Rare), and a "+" tier adds the next
 * tier's colour to the plate's top-right corner. Mythic+ and Supreme cards have a frame and a star
 * row: Mythic+ allows up to three stars and Supreme four, and the frame's top-right
 * corner is dark gold only on Supreme. The plate's colour is read on its sides,
 * where the hero's art covers least of it.
 *
 * A reading is sure only for a plain Epic plate, orange down both sides and in its
 * corner, and for a counted row read with its corner. Every other reading is a
 * guess for review: on roster cards below S+, hair, hats and the hero's colours
 * often cover a side, art over the corner hides a "+", and the star row of a
 * Mythic+ card is seldom found where an S+ card's would be. */

import { hsvAt } from '../core/image'
import type { Rect, RgbaImage } from '../core/types'
import { countStars, type StarRow } from './stars'
import type { TierReading } from './types'

const SUPREME = -1
const MYTHIC_PLUS = -2
const MYTHIC = -3
const LEGENDARY = -5
const EPIC = -7
const ELITE = -9
const RARE = -11

type Paint = 'orange' | 'gold' | 'red' | 'purple' | 'lilac' | 'blue' | 'pale' | 'other'

// The roster's cream ground, which shows round a plate's corners.
const GROUND = [236, 231, 220] as const
const isGround = (shot: RgbaImage, x: number, y: number): boolean => {
  const i = (y * shot.width + x) * 4
  const d = shot.data
  return (
    Math.abs(d[i]! - GROUND[0]) < 18 &&
    Math.abs(d[i + 1]! - GROUND[1]) < 18 &&
    Math.abs(d[i + 2]! - GROUND[2]) < 22
  )
}

const paintOf = ([h, s, v]: [number, number, number]): Paint => {
  if (v < 0.25) return 'other'
  if (s < 0.12) return v > 0.75 ? 'pale' : 'other'
  if ((h >= 340 || h < 12) && s > 0.4) return 'red'
  if (h >= 12 && h < 48) return v > 0.68 ? 'orange' : 'gold'
  if (h >= 190 && h < 245) return s > 0.15 ? 'blue' : 'pale'
  if (h >= 245 && h < 300) return v > 0.75 && s < 0.35 ? 'lilac' : 'purple'
  return 'other'
}

// Each paint's share of the pixels in a part of the box, given as fractions of its
// width and height, the ground left out.
const paints = (
  shot: RgbaImage,
  box: Rect,
  [x0, x1]: readonly [number, number],
  [y0, y1]: readonly [number, number],
): Map<Paint, number> => {
  const seen = new Map<Paint, number>()
  let n = 0
  for (let y = Math.round(box.y + y0 * box.h); y <= Math.round(box.y + y1 * box.h); y++) {
    for (let x = Math.round(box.x + x0 * box.w); x <= Math.round(box.x + x1 * box.w); x++) {
      if (x < 0 || y < 0 || x >= shot.width || y >= shot.height || isGround(shot, x, y)) continue
      const paint = paintOf(hsvAt(shot, x, y))
      seen.set(paint, (seen.get(paint) ?? 0) + 1)
      n++
    }
  }
  for (const [paint, count] of seen) seen.set(paint, count / n)
  return seen
}

const SIDE_ROWS = [0.15, 0.7] as const
const CORNER = { x: [0.74, 0.92], y: [0.02, 0.12] } as const

// The plate colours, the tier each names and the colour its "+" corner adds, with
// the share of the corner that colour takes to name the "+". The corner of Elite+
// and Rare+ is unknown, so they are never guessed.
const PLATES: readonly { paint: Paint; tier: number; plus?: { paint: Paint; share: number } }[] = [
  { paint: 'orange', tier: EPIC, plus: { paint: 'red', share: 0.12 } },
  { paint: 'red', tier: LEGENDARY, plus: { paint: 'pale', share: 0.3 } },
  { paint: 'purple', tier: ELITE },
  { paint: 'blue', tier: RARE },
  { paint: 'lilac', tier: MYTHIC },
]

// A plain Epic plate is sure with this share of orange down its sides and in its
// corner, and no more than `red` of red in the corner. The Epic plates that pass
// have 0.59 and more on their sides; Epic+ corners hold 0.43 to 0.54 orange and
// 0.16 or more red.
const PLAIN_EPIC = { sides: 0.55, corner: 0.75, red: 0.03 } as const
// The corner's dark gold on a starred card: 0.33 or more on Supreme frames whose row
// is counted, 0.07 or less on Mythic+.
const GOLD = { supreme: 0.25, mythic: 0.08 } as const

const readPlate = (shot: RgbaImage, box: Rect, corner: ReadonlyMap<Paint, number>): TierReading => {
  const left = paints(shot, box, [0.07, 0.2], SIDE_ROWS)
  const right = paints(shot, box, [0.8, 0.93], SIDE_ROWS)
  const side = (paint: Paint): number => ((left.get(paint) ?? 0) + (right.get(paint) ?? 0)) / 2
  const plate = PLATES.reduce((best, p) => (side(p.paint) > side(best.paint) ? p : best))
  const share = (paint: Paint): number => corner.get(paint) ?? 0
  if (plate.plus && share(plate.plus.paint) >= plate.plus.share) {
    return { level: plate.tier + 1, sure: false }
  }
  const sure =
    plate.tier === EPIC &&
    side('orange') >= PLAIN_EPIC.sides &&
    share('orange') >= PLAIN_EPIC.corner &&
    share('red') <= PLAIN_EPIC.red
  return { level: plate.tier, sure }
}

export function readTier(shot: RgbaImage, box: Rect, row: StarRow): TierReading {
  const corner = paints(shot, box, CORNER.x, CORNER.y)
  const { stars, sure } = countStars(shot, box, row)
  if (stars === null) return readPlate(shot, box, corner)
  // Pale art where the stars would be can count as a star or two, in doubt, on a card
  // that has none, so a plate sure of its tier stands over such a count.
  if (!sure) {
    const plate = readPlate(shot, box, corner)
    if (plate.sure) return plate
  }
  if (stars > 4) return { level: SUPREME, sure: false }
  if (stars === 4) return { level: SUPREME, sure }
  const gold = corner.get('gold') ?? 0
  if (gold >= GOLD.supreme) return { level: SUPREME, sure }
  if (gold <= GOLD.mythic) return { level: MYTHIC_PLUS, sure }
  return { level: gold >= (GOLD.supreme + GOLD.mythic) / 2 ? SUPREME : MYTHIC_PLUS, sure: false }
}
