import { describe, expect, it } from 'vitest'

import { buildArtifactTable } from '@/lib/import/artifact/artifacts'
import { FRAME_NAMES, FRAME_SCALES, prepareFrameRefs } from '@/lib/import/card/frames'
import { buildHeroTable } from '@/lib/import/card/heroes'
import type { RgbaImage } from '@/lib/import/core/types'
import { BOARD_HEXES, hexCentre } from '@/lib/import/screens/formation/board'
import { readFormation } from '@/lib/import/screens/formation/formation'
import {
  CARD_PITCH,
  CARD_SCALE,
  CARD_STARTS,
  CARD_TOP,
} from '@/lib/import/screens/formation/layout'
import { Team } from '@/lib/types/team'
import { drawBoard } from '../../../../fixtures/formationBoard'
import { createImage, fillRect } from '../../../../fixtures/image'

type Rgb = [number, number, number]

// Each hero's portrait is two colours side by side, as is the face on its card.
const HEROES: [Rgb, Rgb][] = [
  [
    [230, 40, 40],
    [40, 40, 230],
  ],
  [
    [40, 200, 40],
    [230, 40, 200],
  ],
  [
    [240, 220, 40],
    [40, 60, 90],
  ],
  [
    [40, 220, 230],
    [200, 90, 30],
  ],
  [
    [250, 250, 250],
    [120, 30, 160],
  ],
]
const portrait = ([left, right]: [Rgb, Rgb]): RgbaImage => {
  const image = createImage(180, 248)
  fillRect(image, 0, 0, 90, 248, left)
  fillRect(image, 90, 0, 90, 248, right)
  return image
}
// A brown border round a see-through middle.
const frame = (): RgbaImage => {
  const image = createImage(280, 404)
  fillRect(image, 0, 0, 280, 404, [150, 90, 50])
  for (let y = 30; y < 374; y++)
    for (let x = 30; x < 250; x++) image.data[(y * 280 + x) * 4 + 3] = 0
  return image
}

const heroes = buildHeroTable(HEROES.map((h, i) => ({ characterId: i + 1, image: portrait(h) })))
const refs = {
  frames: prepareFrameRefs(FRAME_NAMES.map(frame)),
  heroes,
  board: heroes,
  units: buildHeroTable([]),
  artifacts: buildArtifactTable([]),
}

const FIT = { scale: CARD_SCALE, x: 330, y: 280, support: 1 }
const CARDS_TOP = Math.round(FIT.y + CARD_TOP * FIT.scale)

// The ally tiles lit, and the five cards under the board.
function drawShot(height: number): RgbaImage {
  const shot = drawBoard(660, height, FIT)
  for (const hex of BOARD_HEXES.filter(({ r }) => r > 0)) {
    const { x, y } = hexCentre(FIT, hex)
    fillRect(shot, Math.round(x) - 25, Math.round(y) + 2, 50, 16, [170, 170, 170])
  }
  const { image } = refs.frames.find((ref) => ref.scale === FRAME_SCALES[1])!
  HEROES.forEach(([left, right], k) => {
    const x0 = Math.round(FIT.x + (CARD_STARTS[0] + k * CARD_PITCH) * FIT.scale)
    fillRect(shot, x0, CARDS_TOP, 42, image.height, left)
    fillRect(shot, x0 + 42, CARDS_TOP, image.width - 42, image.height, right)
    for (let y = 0; y < image.height && CARDS_TOP + y < height; y++) {
      for (let x = 0; x < image.width; x++) {
        const from = (y * image.width + x) * 4
        if (image.data[from + 3]! < 200) continue
        shot.data.set(image.data.subarray(from, from + 4), ((CARDS_TOP + y) * 660 + x0 + x) * 4)
      }
    }
  })
  return shot
}

describe('readFormation', () => {
  // A cut through the faces read five strangers, most of them as sure.
  it('reads the cards while their faces are in the shot, and none cut through them', () => {
    const cards = (height: number): number[] =>
      readFormation(drawShot(height), refs).sides[Team.ALLY].map(
        (cell) => cell.candidates[0]!.characterId,
      )
    expect(cards(CARDS_TOP + 70)).toEqual([1, 2, 3, 4, 5])
    expect(cards(CARDS_TOP + 50)).toEqual([])
  })
})
