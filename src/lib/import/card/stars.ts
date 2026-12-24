/* Refinement from the star row above the face. The row sits a fixed distance
 * above the card box's centre, and a full row's six stars sit at fixed places
 * across the card. A row gains a star every five exclusive-weapon levels, and
 * refinement starts only once it holds six; a short row of one to five stars is
 * refinement -5 to -1. A short row is centred too: an odd count puts its stars
 * in the gaps between the six places, an even count leaves the outer places
 * empty. The row is full when its inner places are brighter than the gaps
 * between them and every place about as bright as the inner ones. A short row
 * is counted star by star, outwards from the middle (countStars). Bright blobs
 * are not counted: beside a short row the frame's side pieces and gold arcs and
 * the hero's headwear are as bright as stars, and they can light the outer
 * places on their own. The colour family comes from the bright pixels over the
 * six places. A short row waits for review when a refined family's colour is
 * strong, as a full row's outer stars can hide on a blurred capture, unless its
 * own stars are a plain star's blue. It also waits when it is faintly pink and a
 * pixel or two to the side would make it full: a faded R4 row read off its places.
 *
 * Bright headwear beside an unrefined row (a hat, a crown, coloured hair)
 * can tint the colour toward a refined family, so a refined reading is sure
 * only when its family's evidence is strong: a real refined row is one colour
 * from end to end. A full R4 row is a pale rainbow, and an R0 row's stars are
 * tinted blue. A JPEG smears the rainbow's colours into one another and can erase
 * them star by star, but it keeps their average, so the two are told apart by how
 * warm the row's bright pixels are together. */

import { hsvAt, median } from '../core/image'
import type { Rect, RgbaImage } from '../core/types'
import type { RefinementReading, StarFamily } from './types'

const BAND_ROWS = 7
const BRIGHT = 0.78
// A bright pixel is coloured above this saturation.
const COLOURED = 0.15
const STAR_BRIGHT = 0.72
// A place's brightness is its bright pixels over the three columns around it. A
// full row's inner four places beat the gaps by `lead` on average, and none of
// its places has less than `even` of the inner four's mean. In
// screenshots full rows' inner places beat the gaps by 2.3 or more and their
// dimmest place has 0.82 of the inner mean or more. On result screens rows of
// three or five, whose stars sit in the gaps, trail them by 2.5 or more, and rows
// of two or four leave a place at 0.53 of the inner mean or less; on the roster,
// pale art behind a row of two has lifted its dimmest place to 0.63.
const FULL = { lead: 1, even: 0.7 } as const
// Colour is read within this many pixels of each place.
const STAR_REACH = 4
// Evidence a refined reading needs to be sure, about 85% of the weakest
// correctly read row of each level, and for R1 just under it: the purple share
// (R1), colour strength and gold share (R2) and red share (R3).
const SURE = { purple: 0.58, chroma: 0.29, gold: 0.5, red: 0.37 } as const
// The pink share that marks an R4 row. On a full-size capture every one has it, and one
// R0 row in 800. Compression takes it from many R4 rows, and gives it to fewer than one
// R0 row in ten.
const PINK = 0.01
// How much redder than blue a full white row's bright pixels are, of 255, for its
// middle star and for the row as a whole. From `r4` up the middle star makes the row
// R4's, surely so when both reach `r4Sure`, or `r4Faint` in a row with no pink, and up
// to `r0Sure` it is surely R0's. The middle star stands for the row because a frame's
// gold arc or headwear can tint the outer ones. On result cards it measures -14 or less
// in R0 rows and -1 or more in R4 rows. Heavy compression spreads a card's warm colours
// into its R0 stars, up to 7 at 720 pixels wide, mostly without R4's pink.
const WARMTH = { r4: -4, r0Sure: -7, r4Sure: 0, r4Faint: 4 } as const
// Heavy compression at 600 pixels wide can warm an R0 row past those bounds, but not
// evenly: a card's warm colours reach some of its stars and turn them yellow, while an
// R4 row's rainbow warms every star and leans pink. So a row with a smaller share of
// pink than `pink` is surely R4 only from a lean (starTints) of `lean`. Such R4 rows
// measure 8 or more, and on the poorest copies one in 20 falls short; most R0 rows warm
// enough to pass for R4 measure 5 or less.
const EVEN = { pink: 0.06, lean: 6 } as const
// The warmest a single star of a plain short row may be. They measure -9 or less, and
// up to 12 on the poorest copies; shimmering art drawn behind the stars, warmer.
const PLAIN_STAR = 5
// Among purple pixels a white row is surely R4 only by its rainbow: at least `warm` of
// its coloured pixels are yellow and no star's are more than `blue` blue.
// R1's stars are no bluer either.
const RAINBOW = { warm: 0.2, blue: 0.5 } as const
// Purple shares of a row's bright pixels. From `r1` the row is R1's purple: on
// result screenshots R1 rows measure 0.584 or more, and R4 rows up to 0.22, the
// highest where the stars' lilac lower edge falls inside the band. A white row
// (R0 or R4) from `mixed` may be an R1 row that headwear tints or a capture
// fades, so it is sure only as R4 by its rainbow, with at least `starWarm` of
// every star's coloured pixels yellow: a frame arc can lend an R1 row's outer
// stars yellow, not its inner ones. On result screenshots the R4 rows in this
// range hold 16% yellow or more in every star, and every R1 row has a star with
// none. A phone's JPEG can leave a star of an R4 row with none, so rows below
// `mixed` do without it.
const PURPLE = { r1: 0.4, mixed: 0.2, starWarm: 0.04 } as const

// A star's pixels are bright and white or blue: unrefined stars, the only ones a
// short row has. The roster's cream plate and much art behind a row are as bright
// but warmer.
const STAR_PIXEL = { value: 0.85, grey: 0.2, blue: [170, 250] } as const
// Rows from one above the star row's top: a short row's stars sit higher on some
// screens than a full row's band reaches.
const COUNT_ROWS = 9
// A place holds a star when its star pixels outnumber those of the places half a
// pitch either side, on both halves of the row (a place's contrast). The middle's
// contrast less the inner pair's decides an odd count from an even one, by
// `parity` either way; each further pair of stars is there from `five`, `four` or
// `six` and missing up to `three` or `two` (`notSix` for a third pair after a
// second). Stars beside the middle one that stand out by less than `on` but hold
// `beside` star pixels are there, blurred: a lone star's neighbours hold none. A
// count is sure only when its stars stand out by `clear` and the pairs that settle
// it are on the right side of their bounds. On roster, result, team and knockout
// cards every sure count of a short row is right; a 5-star row on a blurred
// capture, whose stars stand out by 4 and 6, reads as 3 below a `clear` of 6. No
// card without a row is counted sure, and the only full rows counted surely short
// are purple ones whose middle stars alone hold white (`purpleStars` in readStars).
// A refined row's outer stars under a gold frame arc are bright but not white, so the
// count misses them. A star there still stands out from the places beside it in
// bright pixels of any colour, by about 15 where an arc covers it whole; the places
// a full row would add to a short row stand out by 7 at most.
// Pale art can sit where a row's outer stars would and pass for them. A star ends
// within the rows counted and such art runs on, so a count of three or more is
// sure only when its outer stars hold no more than `spread` star pixels above and
// below those rows beyond what the inner stars hold. On result and team cards a
// true row's outer stars hold at most 2 more; pale art beside a row of two has held
// 4 more.
// Such art can also end where a star does and stand out as far, yet hold fewer star
// pixels than a star. On result cards the outer stars of a row of four hold 15 to 20
// each, and pale art beside a row of two has held 13, so a count of four is sure only
// when both of its outer stars hold `whole`, and a count of two only when the places a
// row of four adds do not.
// An R0 row's end stars hold 8 star pixels or more. A row of four under a frame's gold
// arcs, which are as bright as stars at the ends of a row of six, holds none there, so a
// white row with less than `end` at either end is not R0's.
const TINTED = 10
const COUNT = {
  parity: 8,
  on: 4,
  beside: 10,
  clear: 6,
  five: 8,
  three: 0,
  four: 5,
  two: 1,
  six: 8,
  notSix: 0,
  spread: 2,
  whole: 15,
  end: 4,
} as const
// The rows looked at above and below the rows counted.
const SPILL_ROWS = [-2, -1, COUNT_ROWS, COUNT_ROWS + 1, COUNT_ROWS + 2] as const

/* Where a screen's cards hold their star row, measured from the card's box: the
 * row's top `above` pixels over the box's centre, and a full row's six stars
 * `pitch` apart, centred `left` pixels left of the box's middle. Each screen
 * draws its cards' row in its own place, whatever frame matched. */
export interface StarRow {
  above: number
  pitch: number
  left: number
}

/* The top pixel row of the star band of a card's box. The count of a short row
 * looks up to three rows above it. */
export const starRowTop = (box: Rect, row: StarRow): number =>
  box.y + Math.round(box.h / 2) - row.above

/* The columns of a row's stars, left to right. */
const rowPlaces = (box: Rect, row: StarRow, stars: number): number[] => {
  const centre = box.x + box.w / 2 - row.left
  return Array.from({ length: stars }, (_, k) =>
    Math.round(centre + (k - (stars - 1) / 2) * row.pitch),
  )
}

/* The columns of a full row's six stars and of the five gaps between them, where a
 * row of five puts its stars. */
interface StarPlaces {
  places: readonly number[]
  gaps: readonly number[]
}

const starPlaces = (box: Rect, row: StarRow): StarPlaces => ({
  places: rowPlaces(box, row, 6),
  gaps: rowPlaces(box, row, 5),
})

const brightAround = (shot: RgbaImage, band: Rect, x: number): number => {
  let n = 0
  for (let y = band.y; y < band.y + band.h; y++) {
    for (let xx = x - 1; xx <= x + 1; xx++) {
      if (xx < 0 || y < 0 || xx >= shot.width || y >= shot.height) continue
      if (hsvAt(shot, xx, y)[2] > STAR_BRIGHT) n++
    }
  }
  return n
}

const mean = (values: readonly number[]): number =>
  values.reduce((sum, v) => sum + v, 0) / values.length

const correlation = (a: readonly number[], b: readonly number[]): number => {
  const ma = mean(a)
  const mb = mean(b)
  let ab = 0
  let aa = 0
  let bb = 0
  for (let i = 0; i < a.length; i++) {
    ab += (a[i]! - ma) * (b[i]! - mb)
    aa += (a[i]! - ma) ** 2
    bb += (b[i]! - mb) ** 2
  }
  return aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0
}

const isFull = (shot: RgbaImage, band: Rect, { places, gaps }: StarPlaces): boolean => {
  const lit = places.map((x) => brightAround(shot, band, x))
  const inner = mean(lit.slice(1, 5))
  return (
    inner - mean(gaps.map((x) => brightAround(shot, band, x))) >= FULL.lead &&
    Math.min(...lit) >= FULL.even * inner
  )
}

// No shift adds the stars a short row lacks, so only a full row read off its
// places passes the full test a pixel or two to the side; no short
// row does within `SHIFT`.
const SHIFT = 2
const fullNearby = (shot: RgbaImage, band: Rect, { places, gaps }: StarPlaces): boolean => {
  for (let d = -SHIFT; d <= SHIFT; d++) {
    const at = (x: number): number => x + d
    if (d !== 0 && isFull(shot, band, { places: places.map(at), gaps: gaps.map(at) })) return true
  }
  return false
}

/* The warmth of the row's middle star (how much redder than blue its bright pixels
 * are on average) and of its warmest, and the largest share of blue and the smallest
 * share of yellow among any one star's coloured pixels (a star with none holds no
 * yellow). The lean is the warmth of its second coolest star and how much redder than
 * green its middle star is, together. */
const starTints = (
  shot: RgbaImage,
  band: Rect,
  places: readonly number[],
): { warmth: number; warmest: number; bluest: number; leastWarm: number; lean: number } => {
  const warmths: number[] = []
  const pinks: number[] = []
  let bluest = 0
  let leastWarm = 1
  for (const p of places) {
    let n = 0
    let redder = 0
    let pinker = 0
    let coloured = 0
    let blue = 0
    let yellow = 0
    for (let y = band.y; y < band.y + band.h; y++) {
      for (let x = p - STAR_REACH; x <= p + STAR_REACH; x++) {
        if (x < 0 || y < 0 || x >= shot.width || y >= shot.height) continue
        const [h, s, v] = hsvAt(shot, x, y)
        if (v < BRIGHT) continue
        const i = (y * shot.width + x) * 4
        n++
        redder += shot.data[i]! - shot.data[i + 2]!
        pinker += shot.data[i]! - shot.data[i + 1]!
        if (s <= COLOURED) continue
        coloured++
        if (h >= 180 && h < 240) blue++
        else if (h >= 30 && h < 90) yellow++
      }
    }
    if (n) {
      warmths.push(redder / n)
      pinks.push(pinker / n)
    }
    if (coloured) bluest = Math.max(bluest, blue / coloured)
    leastWarm = Math.min(leastWarm, coloured ? yellow / coloured : 0)
  }
  const secondCoolest = [...warmths].sort((a, b) => a - b)[1] ?? 0
  return {
    warmth: median(warmths),
    warmest: Math.max(...warmths),
    bluest,
    leastWarm,
    lean: secondCoolest + median(pinks),
  }
}

/* Whether a row of `stars` is plain, so blue. A refined family's colour over the six
 * places can still be the art of a card whose own stars are. */
const arePlain = (shot: RgbaImage, box: Rect, row: StarRow, stars: number): boolean => {
  const band = { ...box, y: starRowTop(box, row), h: BAND_ROWS }
  const { warmth, warmest } = starTints(shot, band, rowPlaces(box, row, stars))
  return warmth <= WARMTH.r0Sure && warmest <= PLAIN_STAR
}

const isStarPixel = ([h, s, v]: [number, number, number]): boolean =>
  v > STAR_PIXEL.value &&
  (s < STAR_PIXEL.grey || (h >= STAR_PIXEL.blue[0] && h <= STAR_PIXEL.blue[1]))

/* The number of stars in a row, and whether that count is sure; null where the
 * places do not show a row. A count of six only checks a full row. `notFull` is
 * whether the row surely holds fewer than six, which a count can tell while its
 * number is in doubt: its own stars stand out and the pairs that settle it are
 * on the right side of their bounds, or neither outermost place holds a star.
 * `tinted` is whether the places a full row adds to an even count hold stars of
 * another colour, and `pale` whether the places a row of four adds to a row of two
 * hold less than a star beside two whole ones, as pale art there does. `bareEnds` is
 * whether an end place of a row of six holds too little white for an R0 star. */
export function countStars(
  shot: RgbaImage,
  box: Rect,
  row: StarRow,
): {
  stars: number | null
  sure: boolean
  notFull: boolean
  tinted: boolean
  pale: boolean
  bareEnds: boolean
} {
  const centre = box.x + box.w / 2 - row.left
  const top = starRowTop(box, row) - 1
  const lit = new Map<number, number>()
  const bright = new Map<number, number>()
  for (let k = -6; k <= 6; k++) {
    const x = Math.round(centre + (k / 2) * row.pitch)
    let n = 0
    let b = 0
    for (let y = top; y < top + COUNT_ROWS; y++) {
      for (let xx = x - 1; xx <= x + 1; xx++) {
        if (xx < 0 || y < 0 || xx >= shot.width || y >= shot.height) continue
        const hsv = hsvAt(shot, xx, y)
        if (isStarPixel(hsv)) n++
        if (hsv[2] > STAR_BRIGHT) b++
      }
    }
    lit.set(k, n)
    bright.set(k, b)
  }
  // How far a place's pixels outnumber those half a pitch either side, on both
  // halves of the row.
  const contrast = (counts: Map<number, number>, k: number, of = Math.min): number => {
    const at = (j: number): number => counts.get(j)!
    if (k === 0) return at(0) - Math.max(at(-1), at(1))
    const side = (j: number): number => at(j) - Math.max(at(j - 1), at(j + 1))
    return of(side(k), side(-k))
  }
  const c = [0, 1, 2, 3, 4, 5].map((k) => contrast(lit, k))
  // A pair of stars is surely missing only when neither of its places stands out:
  // one that does, beside one that does not, is a star with its twin hidden or lost.
  const neither = (k: number, there: number, missing: number): boolean =>
    contrast(lit, k, Math.max) < (there + missing) / 2
  const tintedAt = (...ks: number[]): boolean => ks.some((k) => contrast(bright, k) >= TINTED)
  // The star pixels a place holds outside the rows counted, on its fuller side.
  const spill = (k: number): number =>
    Math.max(
      ...[k, -k].map((j) => {
        const x = Math.round(centre + (j / 2) * row.pitch)
        let n = 0
        for (const dy of SPILL_ROWS) {
          for (let xx = x - 1; xx <= x + 1; xx++) {
            const y = top + dy
            if (xx < 0 || y < 0 || xx >= shot.width || y >= shot.height) continue
            if (isStarPixel(hsvAt(shot, xx, y))) n++
          }
        }
        return n
      }),
    )
  const contained = (stars: number): boolean => {
    const places = (stars % 2 ? [0, 2, 4] : [1, 3, 5]).slice(0, Math.ceil(stars / 2))
    const outer = places.pop()!
    return spill(outer) - Math.max(...places.map(spill)) <= COUNT.spread
  }
  const whole = (k: number): boolean => Math.min(lit.get(k)!, lit.get(-k)!) >= COUNT.whole
  const pale = whole(1) && !whole(3)
  const bareEnds = Math.min(lit.get(5)!, lit.get(-5)!) < COUNT.end
  const result = (stars: number | null, sure: boolean, tinted = false, notFull = sure) => ({
    stars,
    sure: sure && (stars === null || stars < 3 || contained(stars)),
    notFull: notFull && stars !== null && stars < 6,
    tinted,
    pale,
    bareEnds,
  })
  const parity = c[0]! - c[1]!
  if (parity >= COUNT.parity) {
    const outer = c[4]! >= (COUNT.five + COUNT.three) / 2 ? 5 : 3
    // Stars beside the middle one that stand out little are still there when they
    // are bright: on a blurred capture the places beside them catch their light.
    if (c[2]! < COUNT.on) {
      const lone = Math.min(lit.get(2)!, lit.get(-2)!) < COUNT.beside
      return result(lone ? 1 : outer, false)
    }
    const clear = Math.min(c[0]!, c[2]!) >= COUNT.clear
    if (c[4]! >= COUNT.five) return result(5, clear)
    if (c[4]! <= COUNT.three)
      return result(3, clear && neither(4, COUNT.five, COUNT.three), false, clear)
    return result(outer, false)
  }
  if (parity <= -COUNT.parity) {
    if (c[1]! < COUNT.on) return result(null, false)
    const clear = c[1]! >= COUNT.clear
    if (c[5]! >= COUNT.six) return result(6, clear && c[3]! >= COUNT.four)
    const four = c[3]! >= (COUNT.four + COUNT.two) / 2
    const settled = four ? c[3]! >= COUNT.clear && c[5]! <= COUNT.notSix : c[3]! <= COUNT.two
    const noSixth = neither(5, COUNT.six, COUNT.notSix)
    const sure =
      clear &&
      settled &&
      (four ? noSixth && whole(3) : !whole(3) && neither(3, COUNT.four, COUNT.two))
    return result(
      four ? 4 : 2,
      sure,
      four ? tintedAt(5) : tintedAt(3, 5),
      clear && (settled || noSixth),
    )
  }
  return result(null, false)
}

// A white star's darkest channel, averaged over plain rows on result cards, where
// stars stand `PICTURE_PITCH` apart: the star and the dark outline it is drawn with.
const PICTURE_PITCH = 9
const PICTURE = [
  [91, 91, 96, 142, 158, 129, 94, 89, 91],
  [133, 116, 117, 164, 177, 158, 132, 129, 134],
  [159, 140, 147, 185, 190, 172, 159, 147, 153],
  [184, 175, 177, 201, 202, 184, 182, 170, 177],
  [171, 182, 187, 201, 207, 198, 197, 181, 163],
  [137, 160, 183, 195, 201, 197, 204, 190, 150],
  [113, 113, 163, 184, 185, 185, 192, 191, 159],
  [109, 87, 149, 179, 174, 168, 171, 181, 164],
  [109, 77, 139, 178, 153, 116, 110, 129, 139],
  [93, 78, 124, 146, 118, 96, 91, 100, 107],
  [84, 85, 108, 121, 106, 92, 86, 85, 85],
] as const
// The picture's middle, from its left and from the star band's top.
const PICTURE_AT = { x: 4, y: 2 } as const
// A row matched by the picture is settled when its worst star correlates by `star`
// and by no more than `fade` less than the star inside it, the middle tells odd from
// even by `parity`, and the next pair of places out holds no star: neither matches by
// `star`, and the worse by `none` at most and `edge` less than the row's own worst.
const MATCH = { star: 0.5, fade: 0.25, parity: 0.1, none: 0.35, edge: 0.15 } as const

/* The number of stars in a row by their picture, or null where it does not settle
 * one, and the row's offset. It looks for the drawn star at each place a row can put
 * one, so pale art, which misleads a count of bright pixels, does not match. The whole
 * row is held to one offset of up to `reach` pixels, the one that fits its stars best.
 * A lone star could be a speck of art and settles nothing. */
function matchStars(
  shot: RgbaImage,
  box: Rect,
  row: StarRow,
  reach = 1,
): { stars: number | null; dx: number; dy: number } {
  const centre = box.x + box.w / 2 - row.left
  const top = starRowTop(box, row)
  const size = row.pitch / PICTURE_PITCH
  const fitAt = (k: number, dx: number, dy: number): number => {
    const x0 = Math.round(centre + (k / 2) * row.pitch) + dx
    const seen: number[] = []
    const drawn: number[] = []
    PICTURE.forEach((line, j) =>
      line.forEach((value, i) => {
        const x = x0 + Math.round((i - PICTURE_AT.x) * size)
        const y = top + dy + Math.round((j - PICTURE_AT.y) * size)
        if (x < 0 || y < 0 || x >= shot.width || y >= shot.height) return
        const at = (y * shot.width + x) * 4
        seen.push(Math.min(shot.data[at]!, shot.data[at + 1]!, shot.data[at + 2]!))
        drawn.push(value)
      }),
    )
    return correlation(seen, drawn)
  }
  // At the best offset: the worst star of a row of each count, and the better of its
  // two outer ones (index = stars).
  let worst: number[] = []
  let outer: number[] = []
  let bestFit = -Infinity
  let offset = { dx: 0, dy: 0 }
  for (let dy = -reach; dy <= reach; dy++) {
    for (let dx = -reach; dx <= reach; dx++) {
      const at = new Map<number, number>()
      for (let k = -5; k <= 5; k++) at.set(k, fitAt(k, dx, dy))
      const counts = [1]
      const ends = [1]
      for (let stars = 1; stars <= 6; stars++) {
        const pair = [at.get(stars - 1)!, at.get(1 - stars)!]
        counts.push(Math.min(stars > 2 ? counts[stars - 2]! : 1, ...pair))
        ends.push(Math.max(...pair))
      }
      const fit = Math.max(
        ...[1, 2].map(
          (n) => counts[n]! + Math.max(0, counts[n + 2]!) + Math.max(0, counts[n + 4]!),
        ),
      )
      if (fit > bestFit) {
        bestFit = fit
        offset = { dx, dy }
        worst = counts
        outer = ends
      }
    }
  }
  const settled = (stars: number | null) => ({ stars, ...offset })
  if (Math.abs(worst[1]! - worst[2]!) < MATCH.parity) return settled(null)
  let stars = 0
  for (let n = worst[1]! > worst[2]! ? 1 : 2; n <= 6; n += 2) {
    if (worst[n]! < MATCH.star || (n > 2 && worst[n - 2]! - worst[n]! > MATCH.fade)) break
    stars = n
  }
  if (stars < 2) return settled(null)
  if (stars > 4) return settled(stars)
  const next = stars + 2
  const ended =
    outer[next]! < MATCH.star &&
    worst[next]! <= MATCH.none &&
    worst[stars]! - worst[next]! >= MATCH.edge
  return settled(ended ? stars : null)
}

/* The stars of a card with no frame to place its row exactly: the count, and whether the
 * star's picture gives it, a count of bright pixels surely does, which pale art can
 * mislead, or neither. Either stands only for stars that are blue. The row is looked for
 * up to `reach` pixels from its place, far enough for a row of two beside pale art to
 * match one of three, so the picture stands only when the count at the row's own place
 * sees no odd number for its even one, or the other way round. */
export function findStars(
  shot: RgbaImage,
  box: Rect,
  row: StarRow,
  reach: number,
): { stars: number | null; by: 'picture' | 'count' | null } {
  const { stars, dx, dy } = matchStars(shot, box, row, reach)
  const found = { ...box, x: box.x + dx, y: box.y + dy }
  if (stars !== null && arePlain(shot, found, row, stars)) {
    const placed = countStars(shot, box, row).stars
    const agrees = placed === null || placed % 2 === stars % 2
    return { stars, by: agrees ? 'picture' : null }
  }
  const count = countStars(shot, found, row)
  const sure = count.sure && count.stars !== null && arePlain(shot, found, row, count.stars)
  return { stars: count.stars, by: sure ? 'count' : null }
}

export function readStars(shot: RgbaImage, box: Rect, row: StarRow): RefinementReading {
  const stars = starPlaces(box, row)
  const { places } = stars
  const x0 = places[0]! - STAR_REACH
  const band = {
    x: x0,
    y: starRowTop(box, row),
    w: places[5]! + STAR_REACH + 1 - x0,
    h: BAND_ROWS,
  }
  const full = isFull(shot, band, stars)

  const hist = new Array<number>(12).fill(0)
  let n = 0
  let cx = 0
  let cy = 0
  let redder = 0
  for (let y = band.y; y < band.y + band.h; y++) {
    for (let x = band.x; x < band.x + band.w; x++) {
      if (x < 0 || y < 0 || x >= shot.width || y >= shot.height) continue
      if (!places.some((p) => Math.abs(p - x) <= STAR_REACH)) continue
      const [h, s, v] = hsvAt(shot, x, y)
      if (v < BRIGHT) continue
      n++
      cx += s * Math.cos((h * Math.PI) / 180)
      cy += s * Math.sin((h * Math.PI) / 180)
      const i = (y * shot.width + x) * 4
      redder += shot.data[i]! - shot.data[i + 2]!
      if (s > COLOURED) hist[Math.floor(h / 30)]! += 1
    }
  }
  const share = hist.map((c) => c / (n || 1))
  const chroma = Math.hypot(cx, cy) / (n || 1)
  const gold = share[1]! + share[2]!
  const red = share[0]! + share[11]!
  const purple = share[8]! + share[9]!
  const magenta = share[10]! + share[11]!
  const coloured = hist.reduce((sum, c) => sum + c, 0)
  const warm = coloured ? (hist[1]! + hist[2]!) / coloured : 0
  const { warmth, bluest, leastWarm, lean } = starTints(shot, band, places)

  let family: StarFamily = 'white'
  let level = warmth >= WARMTH.r4 ? 4 : 0
  if (chroma >= 0.25 && gold >= 0.4) {
    family = 'gold'
    level = 2
  } else if (chroma >= 0.25 && red >= 0.3) {
    family = 'red'
    level = 3
  } else if (purple >= PURPLE.r1) {
    family = 'purple'
    level = 1
  }
  const mixed = purple >= PURPLE.mixed
  const refined =
    level === 1
      ? purple >= SURE.purple
      : level === 2
        ? chroma >= SURE.chroma && gold >= SURE.gold
        : level === 3
          ? red >= SURE.red
          : level === 4 &&
            (mixed
              ? warm >= RAINBOW.warm && bluest <= RAINBOW.blue && leastWarm >= PURPLE.starWarm
              : Math.min(warmth, redder / (n || 1)) >=
                  (magenta >= PINK ? WARMTH.r4Sure : WARMTH.r4Faint) &&
                (magenta >= EVEN.pink || lean >= EVEN.lean))
  const asFull: RefinementReading = {
    level,
    full: true,
    family,
    sure: level === 0 ? !mixed && warmth <= WARMTH.r0Sure : refined,
  }
  const count = countStars(shot, box, row)
  // An R0 row ends in white. An R4 row's ends can be all colour, but its places never
  // count as four sure stars, which are a short row's, warmed by the capture.
  const four =
    family === 'white' &&
    count.bareEnds &&
    (level === 0 || (level === 4 && count.sure && count.stars === 4))
  // The count takes white and blue pixels for stars, so the few in a purple row can
  // pass for a short row, whose own stars are blue.
  const purpleStars = level === 1 && refined && bluest <= RAINBOW.blue
  // Stars of another colour where the count finds none are a full row's, tinted. Any
  // other count in doubt says nothing against a full row: it comes out short on most
  // rows of six.
  if (full && !four && (!count.notFull || count.tinted || purpleStars)) return asFull
  const short = count.stars !== null && count.stars < 6
  const asShort = (stars: number, sure: boolean): RefinementReading => ({
    level: stars - 6,
    full: full && !sure,
    family,
    sure,
  })
  const fadedR4 = !full && magenta >= PINK && fullNearby(shot, band, stars)
  if (
    !full &&
    short &&
    count.sure &&
    !fadedR4 &&
    (!refined || arePlain(shot, box, row, count.stars!))
  )
    return asShort(count.stars!, true)
  // The full test and the count disagree or are in doubt: the stars' picture settles
  // the row, or leaves the count's number for review, an uncounted row offering five
  // stars, the nearest to a full row. The picture says nothing of how much of a star a
  // place holds, and a full row a pixel or two off its places matches one of five.
  const matched = matchStars(shot, box, row).stars
  if (matched === 6 && !four) return asFull
  if (matched !== null && matched < 6 && arePlain(shot, box, row, matched))
    return asShort(matched, !(matched === 4 && count.pale) && !fullNearby(shot, band, stars))
  return asShort(short ? count.stars! : four ? 4 : 5, false)
}
