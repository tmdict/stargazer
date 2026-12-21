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
 * strong, as a full row's outer stars can hide on a blurred capture, and when it
 * is faintly pink and a pixel or two to the side would make it full: a faded R4
 * row read off its places.
 *
 * Bright headwear beside an unrefined row (a hat, a crown, coloured hair)
 * can tint the colour toward a refined family, so a refined reading is sure
 * only when its family's evidence is strong: a real refined row is one colour
 * from end to end. A full R4 row is a pale rainbow. It stands out from R0 by a
 * faint pink tint, which resampling can halve and a phone's JPEG can erase,
 * and by its colours: an unrefined row's stars are tinted blue, while no
 * rainbow star is mostly blue and the row leans yellow. Either sign makes a
 * full white row R4, and R0 is sure only when the row has no pink, little
 * purple and a star that is mostly blue. */

import { hsvAt } from '../core/image'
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
// (R1), colour strength and gold share (R2), red share (R3), and the share of
// stars that carry the pink tint on their own (R4). An R4 row read by its
// rainbow is sure when no star's coloured pixels are more than `rainbowBlue`
// blue. A full R0 row is sure under a pink share of `r0Pink` (unrefined rows
// measure below 0.005, R4 rows above 0.04) and with a star at least `whiteBlue`
// blue.
const SURE = {
  purple: 0.58,
  chroma: 0.29,
  gold: 0.5,
  red: 0.37,
  pinkStars: 0.38,
  r0Pink: 0.01,
  rainbowBlue: 0.5,
  whiteBlue: 0.7,
} as const
const PINK = 0.03
// A full white row is R4's rainbow when at least `warm` of its coloured pixels
// are yellow and no star's are `blue` blue. In screenshots R4 rows
// hold 27% yellow or more and stars at most 43% blue, and every R0 row has a
// star 78% blue or more.
const RAINBOW = { warm: 0.2, blue: 0.6 } as const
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
// cards every sure count is right; a 5-star row on a blurred capture, whose stars
// stand out by 4 and 6, reads as 3 below a `clear` of 6. No card without a row is
// counted sure, and no full row is counted surely short.
// A full row's outer stars under a gold frame arc are bright but not white, so the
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
// when both of its outer stars hold `whole`.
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

/* The columns of a full row's six stars, left to right, and of the five gaps
 * between them, where a row of five puts its stars. */
interface StarPlaces {
  places: readonly number[]
  gaps: readonly number[]
}

const starPlaces = (box: Rect, row: StarRow): StarPlaces => {
  const centre = box.x + box.w / 2 - row.left
  return {
    places: [0, 1, 2, 3, 4, 5].map((k) => Math.round(centre + (k - 2.5) * row.pitch)),
    gaps: [0, 1, 2, 3, 4].map((k) => Math.round(centre + (k - 2) * row.pitch)),
  }
}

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

/* Each star's own tint, from the bright pixels around its place: the share of
 * the row's stars that carry the pink tint, and the largest share of blue and
 * smallest share of yellow among any one star's coloured pixels (a star with
 * none holds no yellow). */
const starTints = (
  shot: RgbaImage,
  band: Rect,
  places: readonly number[],
): { pinkStars: number; bluest: number; leastWarm: number } => {
  let pink = 0
  let bluest = 0
  let leastWarm = 1
  for (const p of places) {
    let n = 0
    let coloured = 0
    let m = 0
    let blue = 0
    let yellow = 0
    for (let y = band.y; y < band.y + band.h; y++) {
      for (let x = p - STAR_REACH; x <= p + STAR_REACH; x++) {
        if (x < 0 || y < 0 || x >= shot.width || y >= shot.height) continue
        const [h, s, v] = hsvAt(shot, x, y)
        if (v < BRIGHT) continue
        n++
        if (s <= COLOURED) continue
        coloured++
        if (h >= 300) m++
        else if (h >= 180 && h < 240) blue++
        else if (h >= 30 && h < 90) yellow++
      }
    }
    if (n && m / n >= PINK) pink++
    if (coloured) bluest = Math.max(bluest, blue / coloured)
    leastWarm = Math.min(leastWarm, coloured ? yellow / coloured : 0)
  }
  return { pinkStars: pink / places.length, bluest, leastWarm }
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
 * another colour. */
export function countStars(
  shot: RgbaImage,
  box: Rect,
  row: StarRow,
): { stars: number | null; sure: boolean; notFull: boolean; tinted: boolean } {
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
  const result = (stars: number | null, sure: boolean, tinted = false, notFull = sure) => ({
    stars,
    sure: sure && (stars === null || stars < 3 || contained(stars)),
    notFull: notFull && stars !== null && stars < 6,
    tinted,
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
    const whole = Math.min(lit.get(3)!, lit.get(-3)!) >= COUNT.whole
    const sure = clear && settled && (four ? noSixth && whole : neither(3, COUNT.four, COUNT.two))
    return result(
      four ? 4 : 2,
      sure,
      four ? tintedAt(5) : tintedAt(3, 5),
      clear && (settled || noSixth),
    )
  }
  return result(null, false)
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
  for (let y = band.y; y < band.y + band.h; y++) {
    for (let x = band.x; x < band.x + band.w; x++) {
      if (x < 0 || y < 0 || x >= shot.width || y >= shot.height) continue
      if (!places.some((p) => Math.abs(p - x) <= STAR_REACH)) continue
      const [h, s, v] = hsvAt(shot, x, y)
      if (v < BRIGHT) continue
      n++
      cx += s * Math.cos((h * Math.PI) / 180)
      cy += s * Math.sin((h * Math.PI) / 180)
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
  const { pinkStars, bluest, leastWarm } = starTints(shot, band, places)
  const rainbow = warm >= RAINBOW.warm && bluest < RAINBOW.blue

  let family: StarFamily = 'white'
  let level = magenta >= PINK || rainbow ? 4 : 0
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
              ? rainbow && bluest <= SURE.rainbowBlue && leastWarm >= PURPLE.starWarm
              : pinkStars >= SURE.pinkStars || (rainbow && bluest <= SURE.rainbowBlue))
  const count = countStars(shot, box, row)
  const short = count.stars !== null && count.stars < 6
  if (!full) {
    const fadedR4 = magenta >= SURE.r0Pink && fullNearby(shot, band, stars)
    // An uncounted short row offers five stars, the nearest to a full row.
    const level = short ? count.stars! - 6 : -1
    return { level, full, family, sure: short && count.sure && !refined && !fadedR4 }
  }
  // A full row the count finds surely short of six has two checks at odds: the
  // count's number, in doubt. On such cards the count was right each time. Stars of
  // another colour where the count finds none are a full row's, tinted. Any other
  // count in doubt says nothing against a full row: it comes out short on most rows
  // of six.
  if (count.notFull && !count.tinted) return { level: count.stars! - 6, full, family, sure: false }
  return {
    level,
    full,
    family,
    sure: level === 0 ? !mixed && magenta < SURE.r0Pink && bluest >= SURE.whiteBlue : refined,
  }
}
