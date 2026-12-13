import { Grid } from '@/lib/grid'
import { Layout, POINTY } from '@/lib/layout'

// Every example board (GridSnippet) draws the same tiles at one size, whatever
// its map, so the boards share one layout and one box round the tiles. A row of
// boards (GridSnippetRow) sizes itself from that box.

const HEX_SIZE = 18

export const snippetLayout = new Layout(POINTY, { x: HEX_SIZE, y: HEX_SIZE }, { x: 0, y: 0 })

const corners = new Grid().keys().flatMap((hex) => snippetLayout.polygonCorners(hex))
const xs = corners.map((corner) => corner.x)
const ys = corners.map((corner) => corner.y)

export const SNIPPET_TILES = {
  minX: Math.min(...xs),
  maxX: Math.max(...xs),
  minY: Math.min(...ys),
  maxY: Math.max(...ys),
}

// A pixel of room on each side for the tiles' outlines.
const OUTLINE_ROOM = 1

export const SNIPPET_BOX = {
  x: Math.floor(SNIPPET_TILES.minX) - OUTLINE_ROOM,
  y: Math.floor(SNIPPET_TILES.minY) - OUTLINE_ROOM,
  width: Math.ceil(SNIPPET_TILES.maxX) - Math.floor(SNIPPET_TILES.minX) + 2 * OUTLINE_ROOM,
  height: Math.ceil(SNIPPET_TILES.maxY) - Math.floor(SNIPPET_TILES.minY) + 2 * OUTLINE_ROOM,
}
