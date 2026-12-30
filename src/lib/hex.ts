/* Hex and grid implementation based on Hexagonal Grids:
 * https://www.redblobgames.com/grids/hexagons/
 */
export class Hex {
  readonly q: number
  readonly r: number
  readonly s: number
  readonly id: number

  // Static direction vectors for neighbor calculations
  private static readonly DIRECTIONS: readonly Hex[] = [
    new Hex(1, -1, 0), // 0: top-right
    new Hex(1, 0, -1), // 1: right
    new Hex(0, 1, -1), // 2: bottom-right
    new Hex(-1, 1, 0), // 3: bottom-left
    new Hex(-1, 0, 1), // 4: left
    new Hex(0, -1, 1), // 5: top-left
  ]

  constructor(q: number, r: number, s: number, id: number = -1) {
    if (q + r + s !== 0) {
      throw new Error(`q=${q} + r=${r} + s=${s} must be 0`)
    }
    this.q = q
    this.r = r
    this.s = s
    this.id = id
  }

  getId(): number {
    return this.id
  }

  equals(other: Hex): boolean {
    return this.q === other.q && this.r === other.r && this.s === other.s
  }

  toString(): string {
    return `${this.q},${this.r},${this.s}`
  }

  add(other: Hex): Hex {
    return new Hex(this.q + other.q, this.r + other.r, this.s + other.s)
  }

  distance(other: Hex): number {
    return (
      (Math.abs(this.q - other.q) + Math.abs(this.r - other.r) + Math.abs(this.s - other.s)) / 2
    )
  }

  neighbor(direction: number): Hex {
    // Properly handle negative numbers with modulo
    const directionIndex = ((direction % 6) + 6) % 6
    const directionHex = Hex.DIRECTIONS[directionIndex]!
    return this.add(directionHex)
  }

  // Hexes on the same upper-left→lower-right diagonal share q - r; the
  // board's middle diagonal is the q = r line (diagonal 0)
  getDiagonal(): number {
    return this.q - this.r
  }

  /**
   * Get all 6 neighbor hexes
   * Order: [top-right, right, bottom-right, bottom-left, left, top-left]
   * Corresponds to direction indices 0-5 clockwise from top-right
   */
  getNeighbors(): Hex[] {
    const neighbors: Hex[] = []
    for (let i = 0; i < 6; i++) {
      neighbors.push(this.neighbor(i))
    }
    return neighbors
  }
}

/** The hex whose centre is nearest to a point given in hex coordinates. The order of
 * the checks decides a point halfway between two. */
export function nearestHex(q: number, r: number, s: number): Hex {
  const [nearQ, nearR, nearS] = [Math.round(q), Math.round(r), Math.round(s)]
  const [offQ, offR, offS] = [Math.abs(nearQ - q), Math.abs(nearR - r), Math.abs(nearS - s)]
  if (offS > offR && offS > offQ) return new Hex(nearQ, nearR, -nearQ - nearR)
  if (offR > offQ) return new Hex(nearQ, -nearQ - nearS, nearS)
  return new Hex(-nearR - nearS, nearR, nearS)
}
