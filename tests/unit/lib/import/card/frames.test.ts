import { describe, expect, it } from 'vitest'

import { crestLevel } from '@/lib/import/card/frames'

describe('crestLevel', () => {
  it('takes P4, then P1, then a crown, each step sure only clear of its cut', () => {
    const plain = { p2: 40, p3: 40, p1Tint: 30, p4Tint: 30 }
    expect(crestLevel(plain)).toEqual({ level: 0, sure: true })
    expect(crestLevel({ ...plain, p2: 10, p3: 15 })).toEqual({ level: 2, sure: true })
    expect(crestLevel({ ...plain, p2: 10, p3: 8 })).toEqual({ level: 3, sure: false })
    expect(crestLevel({ ...plain, p2: 23 })).toEqual({ level: 2, sure: false })
    expect(crestLevel({ ...plain, p1Tint: -20, p2: 10 })).toEqual({ level: 1, sure: true })
    expect(crestLevel({ ...plain, p4Tint: -1, p1Tint: -20 })).toEqual({ level: 4, sure: false })
  })
})
