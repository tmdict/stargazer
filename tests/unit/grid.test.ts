import { describe, expect, it } from 'vitest'

import { Grid, rotatedHexId } from '@/lib/grid'

describe('rotatedHexId', () => {
  it('maps a hex onto its 180-degree counterpart (46 - id on the full grid)', () => {
    const grid = new Grid()
    expect(rotatedHexId(grid, 1)).toBe(45)
    expect(rotatedHexId(grid, 45)).toBe(1)
    expect(rotatedHexId(grid, 14)).toBe(32)
    expect(rotatedHexId(grid, 23)).toBe(23)
  })
})
