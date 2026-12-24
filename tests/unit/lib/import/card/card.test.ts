import { describe, expect, it } from 'vitest'

import { readCard } from '@/lib/import/card/card'
import { FRAME_NAMES, prepareFrameRefs } from '@/lib/import/card/frames'
import { buildHeroTable } from '@/lib/import/card/heroes'
import { CARD_STARS } from '@/lib/import/screens/roster/layout'
import { readPlate } from '@/lib/import/screens/roster/plate'
import { createImage, fillRect } from '../../../fixtures/image'

describe('readCard', () => {
  // Found in review: a card below S+ took its size from whichever frame it was matched
  // against, which moved its star row and its face by up to three pixels.
  it('gives a card below S+ the size cards are read at, whatever frame it is matched against', () => {
    const refs = {
      frames: prepareFrameRefs(FRAME_NAMES.map(() => createImage(280, 404))),
      heroes: buildHeroTable([{ characterId: 1, image: createImage(180, 248) }]),
    }
    const shot = createImage(130, 170)
    fillRect(shot, 27, 30, 74, 107, [90, 60, 40])
    const { cell } = readCard(shot, refs, { x: 27, y: 30 }, true, CARD_STARS, readPlate)
    expect(cell.box).toEqual({ x: 27, y: 30, w: 74, h: 107 })
  })
})
