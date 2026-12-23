import type { Hex } from '@/lib/hex'
import type { Layout, Point } from '@/lib/layout'

const transformed = (svg: SVGSVGElement, { x, y }: Point, matrix: DOMMatrix): Point => {
  const pt = svg.createSVGPoint()
  pt.x = x
  pt.y = y
  const out = pt.matrixTransform(matrix)
  return { x: out.x, y: out.y }
}

// Convert a grid-SVG-space point (e.g. layout.hexToPixel) to viewport
// coordinates. getScreenCTM folds in the perspective transform + page position,
// so callers placing fixed overlays needn't. Pass the board's own SVG when more
// than one grid is on the page (5 v 5); otherwise the first grid is used. Null if
// the grid SVG isn't mounted.
export function svgPointToScreen(point: Point, svgEl?: SVGSVGElement | null): Point | null {
  const svg = svgEl ?? document.querySelector<SVGSVGElement>('.grid-tiles')
  if (!svg) return null
  const ctm = svg.getScreenCTM()
  if (!ctm) return null
  return transformed(svg, point, ctm)
}

// The way back, for a board's own SVG.
export function screenPointToSvg(point: Point, svg?: SVGSVGElement | null): Point | null {
  const ctm = svg?.getScreenCTM()
  return svg && ctm ? transformed(svg, point, ctm.inverse()) : null
}

// The tile of a board at a point of its SVG, or null. A tile the board does not
// show keeps its place, so only the shown ones are asked.
export function visibleHexAt(
  { visibleHexes, layout }: { visibleHexes: readonly Hex[]; layout: Layout },
  { x, y }: Point,
): number | null {
  const hex = visibleHexes.find((hex) => {
    const corners = layout.polygonCorners(hex)
    // Inside when a line to the right of the point crosses an odd number of sides.
    return corners.reduce((inside, a, k) => {
      const b = corners.at(k - 1)!
      const crosses = a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x
      return crosses ? !inside : inside
    }, false)
  })
  return hex ? hex.getId() : null
}
