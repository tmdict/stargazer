/* The two tabs and the map strip. The Ally and Enemy tabs are the landmarks
 * the card columns hang from, and their colour is the map's result. The
 * strip's circles sit at a fixed pitch about the same centre whether there
 * are three or five, so only the green ring around the current map needs
 * finding: each circle's ring band is scored for green at the rows where
 * green arcs could be, in a band below the enemy panel (the panel's own bars
 * are green too, and a raw capture goes on below) and a little either side
 * of its nominal centre; the best places the whole strip and, with the outer
 * discs, says how many circles it has. The tick or cross under a circle is
 * the left player's result on that map. The header's halves show the series
 * result, not the map's, and are not read. */

import { Team } from '@/lib/types/team'
import { hsvAt, median, pixelDistance } from '../../core/image'
import type { Rect, RgbaImage } from '../../core/types'
import { isGreen, ringGreen } from '../match/ring'
import { STRIP, SUMMARY_BAR, TAB_REGION, TABS, type Region } from './layout'

const isCream = (r: number, g: number, b: number): boolean =>
  r > 190 && g > 180 && b > 160 && Math.max(r, g, b) - Math.min(r, g, b) < 50

const regionAt = (region: Region, x: number, y: number): Rect => ({
  x: x + region.dx,
  y: y + region.dy,
  w: region.w,
  h: region.h,
})

// ---------- the strip ----------

interface StripReading {
  // 0-based circle the ring is on.
  mapIndex: number
  mapResults: (Team | null)[]
  // How many circles the strip has: three or five.
  mapCount: number
}

// Cream fraction of a circle's inner disc: present on the strip, absent
// where a three-circle strip has no outer circles.
const discCream = (shot: RgbaImage, cx: number, cy: number, radius: number): number => {
  let n = 0
  let cream = 0
  const r = radius * 0.45
  for (let y = Math.round(cy - r); y <= cy + r; y++) {
    for (let x = Math.round(cx - r); x <= cx + r; x++) {
      if (x < 0 || y < 0 || x >= shot.width || y >= shot.height) continue
      if (pixelDistance(x - cx, y - cy) > r) continue
      n++
      const p = (y * shot.width + x) * 4
      if (isCream(shot.data[p]!, shot.data[p + 1]!, shot.data[p + 2]!)) cream++
    }
  }
  return n ? cream / n : 0
}

// The tick or cross at a circle's lower right: orange for the left player's
// win, blue for a loss, null where it is cropped off or unreadable.
const readBadge = (shot: RgbaImage, cx: number, cy: number, radius: number): Team | null => {
  const bx = Math.round(cx + radius * 0.72)
  const by = cy + Math.round(radius * 0.72)
  const br = Math.round(radius * 0.36)
  const y1 = Math.min(shot.height - 1, by + br)
  if (y1 < by - br + 6) return null
  let orange = 0
  let blue = 0
  let n = 0
  for (let y = by - br; y <= y1; y++) {
    for (let x = bx - br; x <= bx + br; x++) {
      if (x < 0 || y < 0 || x >= shot.width) continue
      n++
      const p = (y * shot.width + x) * 4
      const r = shot.data[p]!
      const g = shot.data[p + 1]!
      const b = shot.data[p + 2]!
      if (r > 180 && g > 90 && g < 170 && b < 110) orange++
      if (b > 120 && b > r + 40) blue++
    }
  }
  const need = Math.max(10, Math.round(n * 0.06))
  if (orange >= need && orange > blue) return Team.ALLY
  if (blue >= need && blue > orange) return Team.ENEMY
  return null
}

/* The strip is read without knowing whether it has three or five circles:
 * both layouts share the centre and the pitch, so the ring is searched over
 * all five positions; a ring on an outer one means five circles, and a ring
 * on an inner one is settled by whether the outer positions hold a cream
 * disc at all. Null when no ring is found. */
export function readStrip(shot: RgbaImage, searchTop: number): StripReading | null {
  const W = shot.width
  const pitch = STRIP.pitch * W
  const centre = STRIP.centre * W
  const positions = Array.from({ length: 5 }, (_, i) => centre + (i - 2) * pitch)

  const top = Math.max(0, searchTop)
  const bottom = Math.min(shot.height, top + Math.round(pitch * STRIP.band))
  const greenInRow = new Int32Array(shot.height)
  for (let y = top; y < bottom; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      if (isGreen(shot.data[i]!, shot.data[i + 1]!, shot.data[i + 2]!, STRIP.greenLead)) {
        greenInRow[y]!++
      }
    }
  }
  const arcNear = (y: number): boolean => {
    for (let dy = -4; dy <= 4; dy++) if ((greenInRow[y + dy] ?? 0) >= 2) return true
    return false
  }

  // Candidate centres: rows with a green arc about a radius above and,
  // unless the ring's lower half is cropped away, about a radius below.
  let best = { frac: 0, position: 0, cy: 0, dx: 0, radius: 0 }
  for (const scale of STRIP.radiusScales) {
    const radius = Math.round(pitch * STRIP.radius * scale)
    for (let cy = top + radius; cy < bottom; cy += 2) {
      const below = cy + radius
      if (!arcNear(cy - radius) || (below < shot.height - 4 && !arcNear(below))) continue
      positions.forEach((cx0, i) => {
        for (let dx = -STRIP.slack; dx <= STRIP.slack; dx += 4) {
          const frac = ringGreen(shot, cx0 + dx, cy, radius, STRIP.greenLead)
          if (frac > best.frac) best = { frac, position: i, cy, dx, radius }
        }
      })
    }
  }
  if (best.frac < STRIP.ringFloor) return null
  const { cy, radius } = best
  const outer =
    discCream(shot, positions[0]! + best.dx, cy, radius) > 0.5 &&
    discCream(shot, positions[4]! + best.dx, cy, radius) > 0.5
  const mapCount = best.position === 0 || best.position === 4 || outer ? 5 : 3
  const first = mapCount === 5 ? 0 : 1
  const centres = positions.slice(first, first + mapCount).map((cx) => cx + best.dx)
  return {
    mapIndex: best.position - first,
    mapResults: centres.map((cx) => readBadge(shot, cx, cy, radius)),
    mapCount,
  }
}

// ---------- result colours ----------

/* The game paints results in two colours, named here for the team whose
 * colour it is: orange is the ally's (a win on the Ally tab, the strip and
 * the ally panel), blue the enemy's. */

// One pixel as a result colour. The tab and summary fills are pale (saturation
// about a third for the blue); the panel's dark rows and the cream strip are not.
const resultColourAt = (shot: RgbaImage, x: number, y: number): Team | null => {
  const [h, s, v] = hsvAt(shot, x, y)
  if (v < 0.4) return null
  if (h >= 195 && h <= 245 && s >= 0.22) return Team.ENEMY
  if ((h <= 60 || h >= 330) && s >= 0.4) return Team.ALLY
  return null
}

// A region as a result colour, by the circular mean hue of its saturated pixels.
const resultHue = (shot: RgbaImage, rect: Rect): Team | null => {
  let cx = 0
  let cy = 0
  let n = 0
  for (let y = rect.y; y < rect.y + rect.h; y++) {
    for (let x = rect.x; x < rect.x + rect.w; x++) {
      if (x < 0 || y < 0 || x >= shot.width || y >= shot.height) continue
      const [h, s] = hsvAt(shot, x, y)
      if (s < 0.25) continue
      n++
      cx += Math.cos((h * Math.PI) / 180)
      cy += Math.sin((h * Math.PI) / 180)
    }
  }
  if (n < 50) return null
  const hue = ((Math.atan2(cy, cx) * 180) / Math.PI + 360) % 360
  if (hue >= 180 && hue <= 260) return Team.ENEMY
  if (hue <= 60 || hue >= 330) return Team.ALLY
  return null
}

// Fraction of a region painted in either result colour.
const solidResultFraction = (shot: RgbaImage, rect: Rect): number => {
  let n = 0
  let hit = 0
  for (let y = rect.y; y < rect.y + rect.h; y++) {
    for (let x = rect.x; x < rect.x + rect.w; x++) {
      if (x < 0 || y < 0 || x >= shot.width || y >= shot.height) continue
      n++
      if (resultColourAt(shot, x, y) !== null) hit++
    }
  }
  return n ? hit / n : 0
}

/* Whether a panel's summary bar sits under a fifth card whose top-left is
 * (x, y): a solid band, not the thin orange and blue stat bars a card row holds. */
export const hasSummaryBar = (shot: RgbaImage, x: number, y: number): boolean =>
  solidResultFraction(shot, regionAt(SUMMARY_BAR, x, y)) >= SUMMARY_BAR.solid

// ---------- the tabs ----------

export interface TabBlock {
  top: number
  bottom: number
  // Orange when that team won this map, blue when it lost.
  colour: Team
}

export interface TabPair {
  ally: TabBlock
  enemy: TabBlock
}

// A pair as found in a shot, with the tabs' shared left edge and width and the distance
// from one's lower edge to the other's, which frame the panel (panel.ts).
export interface FoundTabs extends TabPair {
  left: number
  width: number
  rise: number
}

// A row's stretches of result colour, bridging gaps up to `gap` pixels (the
// tab's lettering, anti-aliasing), each with its main colour and how much of
// the stretch that colour fills.
interface ColourRun {
  start: number
  end: number
  colour: Team
  fill: number
}

const colourRuns = (shot: RgbaImage, y: number, gap: number): ColourRun[] => {
  const runs: ColourRun[] = []
  let start = -1
  let end = -1
  let orange = 0
  let blue = 0
  const close = (): void => {
    if (start < 0) return
    runs.push({
      start,
      end,
      colour: orange >= blue ? Team.ALLY : Team.ENEMY,
      fill: Math.max(orange, blue) / (end - start + 1),
    })
  }
  for (let x = 0; x < shot.width; x++) {
    const c = resultColourAt(shot, x, y)
    if (c === null) continue
    if (start < 0 || x - end > gap) {
      close()
      start = x
      orange = 0
      blue = 0
    }
    end = x
    if (c === Team.ALLY) orange++
    else blue++
  }
  close()
  return runs
}

// Fraction of a row span in either result colour, sampled every other pixel.
const colouredFraction = (shot: RgbaImage, y: number, x0: number, x1: number): number => {
  let n = 0
  let hit = 0
  for (let x = Math.round(x0); x <= x1; x += 2) {
    n++
    if (resultColourAt(shot, x, y) !== null) hit++
  }
  return n ? hit / n : 0
}

/* How far from the middle of pixel (x, y), which has a tab's colour, the tab ends along
 * (dx, dy), to a fraction of a pixel: half-way between that colour and the ground past
 * it. A small or compressed shot blurs the edge over a few pixels that are no longer
 * the tab's colour, and counting whole ones would make the tab, and with it the
 * panel's scale, up to 2% too small. Null where no edge is in reach. */
const edgePast = (shot: RgbaImage, x: number, y: number, dx: number, dy: number): number | null => {
  const at = (step: number, c: number): number => {
    const px = Math.min(shot.width - 1, Math.max(0, x + dx * step))
    const py = Math.min(shot.height - 1, Math.max(0, y + dy * step))
    return shot.data[(py * shot.width + px) * 4 + c]!
  }
  const span = [0, 1, 2].map((c) => at(-TABS.blur, c) - at(TABS.blur, c))
  const length = span.reduce((sum, d) => sum + d * d, 0)
  // How much of the tab's colour is left `step` pixels out, 1 on the tab to 0 past it.
  const share = (step: number): number =>
    span.reduce((sum, d, c) => sum + (at(step, c) - at(TABS.blur, c)) * d, 0) / (length || 1)
  for (let step = -TABS.blur; step < TABS.blur; step++) {
    const [here, next] = [share(step), share(step + 1)]
    if (here >= 0.5 && next < 0.5) return step + (here - 0.5) / (here - next)
  }
  return null
}

/* Where a tab's side edge stands in a row (a pixel `x` spans x to x + 1), from the last
 * pixel `x` of the tab's colour there. A tab that reaches the side of the shot is cut
 * off there and has no edge to measure. */
const sideEdge = (shot: RgbaImage, y: number, x: number, out: 1 | -1): number => {
  const side = out === 1 ? x + 1 : x
  if (side === 0 || side === shot.width) return side
  const past = edgePast(shot, x, y, out, 0)
  return past === null ? side : x + 0.5 + out * past
}

/* Where a tab's lower edge stands, from its last row: the median over the left half of
 * its width, clear of its rounded corner. */
const lowerEdge = (shot: RgbaImage, y: number, left: number, width: number): number => {
  const edges: number[] = []
  for (let x = Math.round(left + width * 0.1); x < left + width * 0.5; x++) {
    const past = edgePast(shot, x, y, 0, 1)
    if (past !== null) edges.push(y + 0.5 + past)
  }
  return edges.length ? median(edges) : y + 1
}

interface TabRows {
  colour: Team
  top: number
  bottom: number
  // Each of its rows, with where its run starts and ends there.
  rows: number[]
  starts: number[]
  ends: number[]
}

const tabBlock = ({ top, bottom, colour }: TabRows): TabBlock => ({ top, bottom, colour })

/* The Ally and Enemy tabs, the landmarks every panel region hangs from, at
 * whatever scale and offset the shot has the panel. A tab row is a solid run
 * of one result colour with the panel's dark header row after it; rows of
 * one run stacked about half its width high make a tab, and two tabs of one
 * left edge and width, a panel apart, are the pair. The card frames' gold
 * makes narrower runs of the same shape, so the widest pair wins. Null unless
 * both are there. */
export function findTabs(shot: RgbaImage): FoundTabs | null {
  const gap = Math.max(3, Math.round(shot.width * 0.01))
  const blocks: TabRows[] = []
  let open: TabRows[] = []
  for (let y = 0; y < shot.height; y++) {
    const next: TabRows[] = []
    for (const run of colourRuns(shot, y, gap)) {
      const width = run.end - run.start
      const darkTo = run.end + width * TABS.dark.to
      if (width < TABS.minWidth || run.fill < TABS.fill || darkTo >= shot.width) continue
      if (colouredFraction(shot, y, run.end + width * TABS.dark.from, darkTo) > TABS.dark.max) {
        continue
      }
      const block = open.find(
        (b) =>
          b.colour === run.colour &&
          Math.abs(b.starts.at(-1)! - run.start) <= gap &&
          Math.abs(b.ends.at(-1)! - run.end) <= gap,
      )
      if (block) {
        block.bottom = y
        block.rows.push(y)
        block.starts.push(run.start)
        block.ends.push(run.end)
        next.push(block)
      } else {
        const fresh = {
          colour: run.colour,
          top: y,
          bottom: y,
          rows: [y],
          starts: [run.start],
          ends: [run.end],
        }
        blocks.push(fresh)
        next.push(fresh)
      }
    }
    // A block survives a missing row or two (a rounded corner, a letter).
    open = [...next, ...open.filter((b) => !next.includes(b) && y - b.bottom <= 2)]
  }

  const tabs = blocks
    .map((b) => {
      const rows = b.starts.map((start, i) => ({ y: b.rows[i]!, start, end: b.ends[i]! }))
      const left = median(rows.map(({ y, start }) => sideEdge(shot, y, start, -1)))
      const width = median(rows.map(({ y, end }) => sideEdge(shot, y, end, 1))) - left
      return { block: b, left, width, lower: lowerEdge(shot, b.bottom, left, width) }
    })
    .filter(({ block, width }) => {
      const h = block.bottom - block.top + 1
      return h >= width * TABS.height[0] && h <= width * TABS.height[1]
    })
  let best: FoundTabs | null = null
  for (const ally of tabs) {
    for (const enemy of tabs) {
      const rise = enemy.block.top - ally.block.top
      if (
        rise < ally.width * TABS.gap[0] ||
        rise > ally.width * TABS.gap[1] ||
        Math.abs(enemy.left - ally.left) > gap ||
        Math.abs(enemy.width - ally.width) > gap
      ) {
        continue
      }
      const width = (ally.width + enemy.width) / 2
      if (best && width <= best.width) continue
      best = {
        ally: tabBlock(ally.block),
        enemy: tabBlock(enemy.block),
        left: (ally.left + enemy.left) / 2,
        width,
        rise: enemy.lower - ally.lower,
      }
    }
  }
  return best
}

/* The Ally tab beside the top panel, placed from the ally column anchor: it
 * is painted in the map winner's colour. Null when the region reads neither. */
export function readTab(shot: RgbaImage, anchorX: number, anchorY: number): Team | null {
  return resultHue(shot, regionAt(TAB_REGION, anchorX, anchorY))
}
