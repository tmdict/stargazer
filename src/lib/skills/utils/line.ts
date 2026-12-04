import type { Grid } from '../../grid'
import { Hex } from '../../hex'
import type { SkillLine } from '../skill'

/**
 * Hexes strictly between `a` and `b` along a straight axis.
 *
 * Two hexes are joined by a straight, edge-to-edge line only when they share one
 * cube coordinate (equal q, r, or s); the in-between hexes step one cell at a time
 * along that axis. Returns [] when they aren't collinear (no straight line connects
 * them) or are the same / adjacent (nothing sits between).
 */
export function hexesBetween(a: Hex, b: Hex): Hex[] {
  const dq = b.q - a.q
  const dr = b.r - a.r
  const ds = b.s - a.s

  // Collinear iff one delta is 0 (cube coords sum to 0, so a shared coordinate
  // leaves the other two as +/- of each other, a single axis).
  if (dq !== 0 && dr !== 0 && ds !== 0) return []

  const steps = Math.max(Math.abs(dq), Math.abs(dr), Math.abs(ds))
  const stepQ = Math.sign(dq)
  const stepR = Math.sign(dr)
  const stepS = Math.sign(ds)

  const between: Hex[] = []
  for (let k = 1; k < steps; k++) {
    between.push(new Hex(a.q + stepQ * k, a.r + stepR * k, a.s + stepS * k))
  }
  return between
}

/**
 * The two extreme cells of a constant-s lane within `hexes` (those sharing coordinate
 * `s`): the lowest and highest q, i.e. the lane's SW-most and NE-most cells. Returns
 * null when fewer than two such cells are present (no span to draw).
 */
function laneSpan(hexes: Hex[], s: number): [Hex, Hex] | null {
  let min: Hex | undefined
  let max: Hex | undefined
  for (const hex of hexes) {
    if (hex.s !== s) continue
    if (!min || hex.q < min.q) min = hex
    if (!max || hex.q > max.q) max = hex
  }
  return min && max && min.getId() !== max.getId() ? [min, max] : null
}

// Outer corner of a constant-s lane (pointy-top corner indices, see
// Layout.hexCornerOffset): corner 3 (upper-left) faces +s, corner 0 (lower-right) -s.
const HIGH_CORNER = 3
const LOW_CORNER = 0

// A lane's boundary line (corner to corner across the lane), or null when the
// lane is too short to span.
function laneEdge(hexes: Hex[], s: number, corner: number, color: string): SkillLine | null {
  const span = laneSpan(hexes, s)
  if (!span) return null
  return {
    fromHexId: span[0].getId(),
    toHexId: span[1].getId(),
    fromCorner: corner,
    toCorner: corner,
    color,
  }
}

/**
 * The on-board tiles of a band of lanes: the lane of `hexId`, which runs
 * straight from one team's side to the other's, and the `halfWidth` lanes on
 * either side of it.
 */
export function laneBandTiles(grid: Grid, hexId: number, halfWidth: number): number[] {
  const s = grid.getHexById(hexId).s
  return grid
    .getAllTiles()
    .filter((tile) => Math.abs(tile.hex.s - s) <= halfWidth)
    .map((tile) => tile.hex.getId())
}

/**
 * The two boundary lines of a band of lanes, each drawn along the outer edge
 * of its outermost lane. An outer lane past the grid's s-range is clamped to
 * it, so a band that runs off an edge draws along the boundary cells instead
 * of vanishing.
 */
export function laneBandEdges(
  grid: Grid,
  hexId: number,
  halfWidth: number,
  color: string,
): SkillLine[] {
  const hexes = grid.getAllTiles().map((tile) => tile.hex)
  const s = grid.getHexById(hexId).s
  const allS = hexes.map((hex) => hex.s)
  return [
    laneEdge(hexes, Math.min(s + halfWidth, Math.max(...allS)), HIGH_CORNER, color),
    laneEdge(hexes, Math.max(s - halfWidth, Math.min(...allS)), LOW_CORNER, color),
  ].filter((line): line is SkillLine => line !== null)
}

interface HexEdge {
  hex: Hex
  // The neighbor across the edge, off the board or not.
  beyond: Hex
  fromCorner: number
  toCorner: number
}

/**
 * Boundary edges of a hex region: for each hex in `zone`, the edges whose far
 * side is not in the zone. Corner indices follow Layout.hexCornerOffset
 * (pointy-top): the edge facing neighbor direction d spans corners (d + 4) % 6
 * and (d + 5) % 6 (directions step clockwise from top-right, corners clockwise
 * from lower-right). Membership is by coordinates, so passing only on-board
 * hexes outlines a board-clipped region along the board edge too.
 */
function outlineEdges(zone: Hex[]): HexEdge[] {
  const inZone = new Set(zone.map((hex) => hex.toString()))
  const edges: HexEdge[] = []
  for (const hex of zone) {
    for (let direction = 0; direction < 6; direction++) {
      const beyond = hex.neighbor(direction)
      if (!inZone.has(beyond.toString())) {
        edges.push({ hex, beyond, fromCorner: (direction + 4) % 6, toCorner: (direction + 5) % 6 })
      }
    }
  }
  return edges
}

function edgeLines(edges: HexEdge[], color: string): SkillLine[] {
  return edges.map(({ hex, fromCorner, toCorner }) => ({
    fromHexId: hex.getId(),
    toHexId: hex.getId(),
    fromCorner,
    toCorner,
    color,
  }))
}

/** The on-board tiles within `range` of a center. */
export function tilesWithin(grid: Grid, centerHexId: number, range: number): Hex[] {
  const center = grid.getHexById(centerHexId)
  return grid
    .getAllTiles()
    .map((tile) => tile.hex)
    .filter((hex) => center.distance(hex) <= range)
}

/** Outer boundary of a region of tiles, as same-hex corner lines (see SkillLine). */
export function zoneOutline(zone: Hex[], color: string): SkillLine[] {
  return edgeLines(outlineEdges(zone), color)
}

/** Every side of each tile as a dashed border (SkillLine.edge). */
export function dashedBorders(tiles: Hex[], color: string): SkillLine[] {
  return tiles
    .flatMap((hex) => edgeLines(outlineEdges([hex]), color))
    .map((line) => ({ ...line, edge: true }))
}

/**
 * The edges between a region of on-board tiles and the rest of the board, as
 * same-hex corner lines: the region's outline without the stretches along the
 * board's rim.
 */
export function zoneBoundary(grid: Grid, zone: Hex[], color: string): SkillLine[] {
  const inner = outlineEdges(zone).filter(({ beyond }) => grid.getTileOrUndefined(beyond))
  return edgeLines(inner, color)
}

export interface LaneBoundaryClip {
  fromHexId: number
  fromCorner: number
  toHexId: number
  toCorner: number
}

// A lane boundary is shared with the lane one step outward, so a cell in either lane
// meets it. For lane s's outer corner (pointy-top), the cell further out contributes
// the corner two round: the +s side (corner 3) borders lane s+1 at corner 5; the -s
// side (corner 0) borders lane s-1 at corner 2.
const OUTWARD_LANE: Record<number, { ds: number; corner: number }> = {
  3: { ds: 1, corner: 5 },
  0: { ds: -1, corner: 2 },
}

// 2q + r + this is proportional to a boundary vertex's pixel x, which rises
// monotonically toward the NE, so it orders the vertices without any layout math.
const CORNER_NE_BIAS: Record<number, number> = { 0: 1, 2: -1, 3: -1, 5: 1 }

/**
 * Clip a constant-s lane boundary to `hexes`. The line runs along `corner` of lane `s`,
 * but the boundary is shared with the lane one step outward, so cells in EITHER lane
 * bound it: the run spans the SW-most to the NE-most such cell, each contributing the
 * corner it meets the boundary at. Returns null when fewer than two distinct boundary
 * vertices are present. Used to extend/clip a wedge edge to the shown region.
 */
export function clipLaneBoundary(hexes: Hex[], s: number, corner: number): LaneBoundaryClip | null {
  const outward = OUTWARD_LANE[corner]
  if (!outward) return null
  let sw: { hex: Hex; corner: number; key: number } | undefined
  let ne: { hex: Hex; corner: number; key: number } | undefined
  for (const hex of hexes) {
    let c: number
    if (hex.s === s) c = corner
    else if (hex.s === s + outward.ds) c = outward.corner
    else continue
    const key = 2 * hex.q + hex.r + CORNER_NE_BIAS[c]!
    if (!sw || key < sw.key) sw = { hex, corner: c, key }
    if (!ne || key > ne.key) ne = { hex, corner: c, key }
  }
  if (!sw || !ne || sw.key === ne.key) return null
  return {
    fromHexId: sw.hex.getId(),
    fromCorner: sw.corner,
    toHexId: ne.hex.getId(),
    toCorner: ne.corner,
  }
}
