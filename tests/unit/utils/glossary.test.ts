import { describe, expect, it } from 'vitest'

import { glossaryColumns, type GlossaryTerm } from '@/utils/glossary'

const term = (key: string, lines: number): GlossaryTerm => ({
  key,
  name: key,
  description: 'x'.repeat(70 * lines),
  note: null,
  picture: null,
})

const keys = (columns: ReturnType<typeof glossaryColumns>): string[][][] =>
  columns.map((half) => half.map((part) => part.map((t) => t.key)))

describe('glossaryColumns', () => {
  // The page draws a divider only beside a column that holds terms, and its
  // rules assume a later column is empty only when the one before it is.
  it('fills the earlier columns first when there are fewer terms than columns', () => {
    expect(keys(glossaryColumns([term('a', 1)]))).toEqual([
      [['a'], []],
      [[], []],
    ])
    expect(keys(glossaryColumns([term('a', 1), term('b', 1)]))).toEqual([
      [['a'], []],
      [['b'], []],
    ])
  })

  it('shares the short terms out beside a long one instead of leaving a column empty', () => {
    expect(keys(glossaryColumns([term('a', 10), term('b', 1), term('c', 1)]))).toEqual([
      [['a'], []],
      [['b'], ['c']],
    ])
  })
})
