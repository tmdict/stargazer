import { describe, expect, it } from 'vitest'

import { countStars } from '@/lib/import/card/stars'
import { readTier } from '@/lib/import/card/tier'
import type { RgbaImage } from '@/lib/import/core/types'
import { CARD_STARS as ROW } from '@/lib/import/screens/result/layout'
import { createImage, fillRect } from '../../../fixtures/image'
import { frameWithStars, type Rgb } from '../../../fixtures/stars'

type Card = { shot: RgbaImage; box: { x: number; y: number; w: number; h: number } }

const ORANGE: Rgb = [235, 150, 60]
const RED: Rgb = [200, 40, 40]
const PALE: Rgb = [245, 245, 250]

// The box's top-right corner painted down to `foot`, which a pale paint keeps above
// the star row, where it would light the outer places.
const paintCorner = ({ shot, box }: Card, colour: Rgb, foot = 0.15): void =>
  fillRect(shot, box.x + 52, box.y, 20, Math.round(foot * box.h), colour)

// A plate on the roster's cream ground, in a box the size of frameWithStars's.
const plate = (colour: Rgb): Card => {
  const shot = createImage(120, 140)
  const box = { x: 20, y: 20, w: 74, h: 100 }
  fillRect(shot, 0, 0, shot.width, shot.height, [236, 231, 220])
  fillRect(shot, box.x + 3, box.y, box.w - 6, box.h, colour)
  return { shot, box }
}

const tier = (card: Card) => readTier(card.shot, card.box, ROW)

describe('readTier', () => {
  it('is sure only of a plain Epic plate, and takes a "+" from the next colour in its corner', () => {
    expect(tier(plate(ORANGE))).toEqual({ level: -7, sure: true })
    const epicPlus = plate(ORANGE)
    paintCorner(epicPlus, RED)
    expect(tier(epicPlus)).toEqual({ level: -6, sure: false })
    expect(tier(plate(RED))).toEqual({ level: -5, sure: false })
    const legendaryPlus = plate(RED)
    paintCorner(legendaryPlus, PALE, 0.08)
    expect(tier(legendaryPlus)).toEqual({ level: -4, sure: false })
  })

  // Found on Epic cards whose pale art over the star row counted as a star: they were
  // offered as Mythic+ and Supreme.
  it('keeps a plain Epic plate sure when pale art counts as a star in doubt', () => {
    const epic = plate(ORANGE)
    const middle = Math.round(epic.box.x + epic.box.w / 2 - ROW.left)
    const top = epic.box.y + epic.box.h / 2 - ROW.above + 1
    fillRect(epic.shot, middle, top - 2, 3, 2, PALE)
    expect(countStars(epic.shot, epic.box, ROW)).toMatchObject({ stars: 1, sure: false })
    expect(tier(epic)).toEqual({ level: -7, sure: true })
  })

  it('tells Supreme from Mythic+ by the stars and the dark gold of the frame corner', () => {
    const white: Rgb = [225, 240, 250]
    // frameWithStars's dark ground reads as a Supreme frame's gold.
    expect(tier(frameWithStars(4, white))).toEqual({ level: -1, sure: true })
    expect(tier(frameWithStars(2, white))).toEqual({ level: -1, sure: true })
    const mythic = frameWithStars(2, white)
    paintCorner(mythic, [120, 80, 160])
    expect(tier(mythic)).toEqual({ level: -2, sure: true })
    // Five stars are more than any tier below S+ allows.
    expect(tier(frameWithStars(5, white))).toEqual({ level: -1, sure: false })
  })
})
