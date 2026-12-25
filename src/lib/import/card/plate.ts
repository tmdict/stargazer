/* The tier of a card below S+ on a screen whose layout places its cards, read twice:
 * from the colours at the plate's edges and from its star row. The layout's place
 * serves, since a card with no frame leaves the frame match up to fifteen pixels off.
 * Each tier paints the parts of the plate the hero's art seldom reaches in its own
 * colours, and art covers some of them on most cards, so a tier is scored by how many
 * parts show its colour rather than by how near they all are. Only Supreme and Mythic+
 * cards have stars. A tier is sure when its colours lead the next tier's and the stars
 * bear it out. */

import { median } from '../core/image'
import type { Rect, RgbaImage } from '../core/types'
import { findStars, type StarRow } from './stars'
import type { TierReading } from './types'

const SUPREME = -1
const MYTHIC_PLUS = -2

// Parts of the plate as first and last pixel columns and rows of a card's box on the copy
// cards are read from: the top-left corner, the top-right corner with the "+" tiers' next
// colour, the plate beside it, the right edge high and low, and the foot under the level.
const SPOTS = [
  { x: [11, 17], y: [12, 14] },
  { x: [62, 66], y: [13, 17] },
  { x: [50, 56], y: [12, 14] },
  { x: [65, 67], y: [20, 45] },
  { x: [65, 67], y: [58, 80] },
  { x: [12, 22], y: [94, 96] },
  { x: [31, 47], y: [94, 96] },
  { x: [56, 65], y: [94, 96] },
] as const

type Colour = readonly [number, number, number]

// Each tier's colour at each spot, the median of its cards. Few Legendary, Mythic, Elite
// and Rare cards have been seen, and Epic art has shown Legendary's red at five spots, so
// those tiers are only offered. The "+" of Elite and Rare has not been seen.
const TIERS: readonly { level: number; settles?: true; colours: readonly Colour[] }[] = [
  {
    level: SUPREME,
    settles: true,
    // prettier-ignore
    colours: [[128, 79, 81], [133, 83, 87], [134, 84, 93], [168, 108, 63], [215, 161, 88], [125, 147, 214], [125, 180, 229], [131, 153, 220]],
  },
  {
    level: MYTHIC_PLUS,
    settles: true,
    // prettier-ignore
    colours: [[239, 235, 242], [110, 80, 126], [221, 162, 92], [190, 155, 172], [180, 162, 202], [193, 131, 164], [190, 185, 185], [198, 201, 202]],
  },
  // Mythic
  {
    level: -3,
    // prettier-ignore
    colours: [[229, 214, 236], [240, 222, 240], [226, 217, 235], [192, 183, 217], [62, 48, 43], [125, 127, 187], [98, 113, 206], [181, 205, 225]],
  },
  // Legendary+
  {
    level: -4,
    settles: true,
    // prettier-ignore
    colours: [[187, 36, 49], [234, 250, 253], [224, 93, 77], [199, 165, 161], [190, 85, 93], [233, 226, 235], [233, 189, 180], [225, 190, 181]],
  },
  // Legendary
  {
    level: -5,
    // prettier-ignore
    colours: [[177, 69, 63], [172, 51, 53], [187, 37, 49], [181, 70, 70], [196, 101, 91], [197, 137, 130], [205, 151, 140], [200, 187, 179]],
  },
  // Epic+
  {
    level: -6,
    settles: true,
    // prettier-ignore
    colours: [[213, 130, 57], [215, 72, 48], [243, 220, 108], [211, 155, 94], [213, 189, 113], [194, 97, 100], [225, 194, 104], [237, 197, 110]],
  },
  // Epic
  {
    level: -7,
    settles: true,
    // prettier-ignore
    colours: [[211, 131, 58], [207, 132, 59], [211, 129, 59], [215, 155, 91], [242, 196, 95], [246, 207, 127], [248, 203, 102], [236, 203, 113]],
  },
  // Elite
  {
    level: -9,
    // prettier-ignore
    colours: [[128, 91, 153], [124, 88, 140], [126, 89, 148], [129, 96, 156], [144, 113, 186], [195, 168, 207], [190, 164, 207], [196, 170, 206]],
  },
  // Rare
  {
    level: -11,
    // prettier-ignore
    colours: [[102, 122, 142], [93, 102, 133], [94, 103, 132], [211, 168, 133], [121, 132, 161], [153, 187, 200], [156, 188, 204], [154, 182, 199]],
  },
]

// A spot shows a tier's colour when no channel is further from it than this. A JPEG at
// quality 60 moves a plate's own colour by less.
const SAME = 30
// The roster's grid places every card within this many pixels, and the matchup's bar
// most of them.
const REACH = 2
// The spots a tier needs, on its own and with a star row that already tells it from
// every tier without one, and its lead over the next tier.
const SHOWN = { bare: 5, starred: 4, lead: 2 } as const

const colourAt = (shot: RgbaImage, at: Rect, spot: (typeof SPOTS)[number]): Colour | null => {
  const channels: [number[], number[], number[]] = [[], [], []]
  for (let y = at.y + spot.y[0]; y <= at.y + spot.y[1]; y++) {
    for (let x = at.x + spot.x[0]; x <= at.x + spot.x[1]; x++) {
      if (x < 0 || y < 0 || x >= shot.width || y >= shot.height) continue
      const i = (y * shot.width + x) * 4
      channels.forEach((values, c) => values.push(shot.data[i + c]!))
    }
  }
  return channels[0].length ? [median(channels[0]), median(channels[1]), median(channels[2])] : null
}

const isSame = (a: Colour, b: Colour): boolean => a.every((v, c) => Math.abs(v - b[c]!) <= SAME)

/* How many spots show each tier's colour, at the offset that suits the tier best. */
const spotsShown = (shot: RgbaImage, placed: Rect): Map<number, number> => {
  const shown = new Map(TIERS.map(({ level }) => [level, 0]))
  for (let dy = -REACH; dy <= REACH; dy++) {
    for (let dx = -REACH; dx <= REACH; dx++) {
      const at = { ...placed, x: placed.x + dx, y: placed.y + dy }
      const seen = SPOTS.map((spot) => colourAt(shot, at, spot))
      for (const { level, colours } of TIERS) {
        const n = seen.filter((colour, i) => colour && isSame(colour, colours[i]!)).length
        shown.set(level, Math.max(shown.get(level)!, n))
      }
    }
  }
  return shown
}

/* A card's tier, were it below S+, and its star row, from the box its screen's layout
 * gives it on the copy cards are read from. */
export function readPlate(shot: RgbaImage, placed: Rect, row: StarRow): TierReading {
  const shown = spotsShown(shot, placed)
  const [best, next] = [...TIERS].sort((a, b) => shown.get(b.level)! - shown.get(a.level)!) as [
    (typeof TIERS)[number],
    (typeof TIERS)[number],
  ]
  const { stars, by } = findStars(shot, placed, row, REACH)
  const mayStar = best.level === SUPREME || best.level === MYTHIC_PLUS
  const counted = (count: number, sure: boolean) => ({
    level: count - 6,
    full: false,
    family: 'white' as const,
    sure,
  })
  // Pale art can count as stars, never match their picture.
  if (stars !== null && stars < 5 && (by === 'picture' || (by === 'count' && mayStar))) {
    const lead = shown.get(SUPREME)! - shown.get(MYTHIC_PLUS)!
    // Mythic+ holds three stars at most.
    const level = stars > 3 || lead >= 0 ? SUPREME : MYTHIC_PLUS
    const told = stars > 3 || Math.abs(lead) >= SHOWN.lead
    const sure = told && shown.get(level)! >= SHOWN.starred
    return { level, sure, stars: counted(stars, true) }
  }
  const lead = shown.get(best.level)! - shown.get(next.level)!
  const sure =
    !mayStar && best.settles === true && shown.get(best.level)! >= SHOWN.bare && lead >= SHOWN.lead
  return { level: best.level, sure, ...(mayStar && { stars: counted(stars ?? 2, false) }) }
}
