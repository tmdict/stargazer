import { describe, expect, it } from 'vitest'

import { distinctStart } from '@/utils/nameFormatting'

describe('distinctStart', () => {
  it('takes one character, or more where another word starts alike', () => {
    const tiers = ['エピック', 'レジェンド', 'ミシック', 'ミラクル']
    const marks = tiers.map((tier) =>
      distinctStart(
        tier,
        tiers.filter((other) => other !== tier),
      ),
    )
    expect(marks).toEqual(['エ', 'レ', 'ミシ', 'ミラ'])
  })
})
