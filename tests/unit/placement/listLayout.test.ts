import { expect, it } from 'vitest'

import { indexForRank } from '@/components/guide/lists/listLayout'
import type { ListEntry } from '@/lib/placement/types'

// A typed place stopped in front of any list that ranks nobody.
it('passes by a list that ranks nobody, unless it holds the hero that moves', () => {
  const rankAt = (tank: ListEntry[], rank: number): number =>
    indexForRank({ page: [120, { list: 'tank' }, 116, 13], tank }, 'page', 3, rank, () => [])

  // 120 is counted above the list and 44 is below its line, so it ranks nobody.
  expect(rankAt([120, { line: true }, 44], 3)).toBe(3)
  expect(rankAt([120, { line: true }, 44], 2)).toBe(2)
  // Behind the list, 13 would count at its place in there, which is no rank.
  expect(rankAt([120, { line: true }, 13], 2)).toBe(1)
})
