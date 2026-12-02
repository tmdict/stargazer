import { describe, expect, it } from 'vitest'

import { cleanSkillText, findMatch, markRanges, renderRichText } from '@/utils/searchHighlight'

describe('cleanSkillText', () => {
  it('collapses value and keyword tokens to their visible text', () => {
    expect(cleanSkillText('deals [[240%]]{atk} to [[2]] [[frontmost|frontmost]] enemies')).toBe(
      'deals 240% to 2 frontmost enemies',
    )
  })
})

describe('renderRichText', () => {
  it('renders a keyword token as its label, searchable like the corpus', () => {
    expect(renderRichText('the [[weakest|weakest]] ally', 'weakest ally')).toEqual([
      { text: 'the ', kind: 'plain', marked: false },
      { text: 'weakest', kind: 'value', marked: true },
      { text: ' ally', kind: 'plain', marked: true },
    ])
  })

  it('marks the case-insensitive match inside a token', () => {
    const pieces = renderRichText('deals [[240%]] damage', 'DEALS 240')
    expect(pieces).toEqual([
      { text: 'deals ', kind: 'plain', marked: true },
      { text: '240', kind: 'value', marked: true },
      { text: '%', kind: 'value', marked: false },
      { text: ' damage', kind: 'plain', marked: false },
    ])
  })

  it('skips chip labels when matching, like the search corpus does', () => {
    const pieces = renderRichText('raises {atk} by [[5]], ATK up', 'atk')
    expect(pieces).toEqual([
      { text: 'raises ', kind: 'plain', marked: false },
      { text: 'ATK', kind: 'stat', tag: 'atk', marked: false },
      { text: ' by ', kind: 'plain', marked: false },
      { text: '5', kind: 'value', marked: false },
      { text: ', ', kind: 'plain', marked: false },
      { text: 'ATK', kind: 'plain', marked: true },
      { text: ' up', kind: 'plain', marked: false },
    ])
  })

  it('marks a phrase spanning an interleaved chip', () => {
    expect(renderRichText('[[150%]]{atk} damage', '150% damage')).toEqual([
      { text: '150%', kind: 'value', marked: true },
      { text: 'ATK', kind: 'stat', tag: 'atk', marked: false },
      { text: ' damage', kind: 'plain', marked: true },
    ])
  })

  it('collapses whitespace runs so corpus matches still mark', () => {
    expect(renderRichText('summons Elona. \nActive. Bryon', 'elona. active')).toEqual([
      { text: 'summons ', kind: 'plain', marked: false },
      { text: 'Elona. Active', kind: 'plain', marked: true },
      { text: '. Bryon', kind: 'plain', marked: false },
    ])
  })

  it('keeps mark offsets exact after length-changing case folds', () => {
    expect(renderRichText('İlk vuruş kalıcı hasar', 'kalıcı')).toEqual([
      { text: 'İlk vuruş ', kind: 'plain', marked: false },
      { text: 'kalıcı', kind: 'plain', marked: true },
      { text: ' hasar', kind: 'plain', marked: false },
    ])
  })
})

describe('markRanges', () => {
  const name = 'Team [S9] (Dream) +1'
  const marked = (...queries: string[]) =>
    markRanges(
      name,
      queries.flatMap((query) => findMatch(name, query) ?? []),
    )

  it('spells the whole text, marking a hit in its own casing (the team-name filter contract)', () => {
    const pieces = marked('(dream)')
    expect(pieces.map((piece) => piece.text).join('')).toBe(name)
    expect(pieces.filter((piece) => piece.marked)).toEqual([{ text: '(Dream)', marked: true }])
  })

  it('marks every hit, in text order, as one mark where hits overlap or touch', () => {
    expect(marked('+1', 'team')).toEqual([
      { text: 'Team', marked: true },
      { text: ' [S9] (Dream) ', marked: false },
      { text: '+1', marked: true },
    ])
    expect(marked('[s9', 's9]', ' (').filter((piece) => piece.marked)).toEqual([
      { text: '[S9] (', marked: true },
    ])
  })
})
