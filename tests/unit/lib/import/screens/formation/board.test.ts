import { describe, expect, it } from 'vitest'

import { fitBoard } from '@/lib/import/screens/formation/board'
import { drawBoard } from '../../../../fixtures/formationBoard'

describe('fitBoard', () => {
  it.each([
    { scale: 67, x: 470, y: 390 },
    { scale: 35, x: 300, y: 500 },
  ])('recovers the scale and centre of a board at $scale px per hex', (fit) => {
    const found = fitBoard(drawBoard(940, 1100, { ...fit, support: 1 }))!
    expect(found.scale).toBeCloseTo(fit.scale, 0)
    expect(Math.abs(found.x - fit.x)).toBeLessThan(2)
    expect(Math.abs(found.y - fit.y)).toBeLessThan(2)
  })

  it('finds no board when part of it is cut off', () => {
    expect(fitBoard(drawBoard(940, 1100, { scale: 67, x: 470, y: 1000, support: 1 }))).toBeNull()
  })
})
