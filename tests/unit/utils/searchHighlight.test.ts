import { describe, expect, it } from 'vitest'

import {
  cleanSkillText,
  findMatch,
  markRanges,
  renderRichText,
  wordStartTest,
} from '@/utils/searchHighlight'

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

  // This test and the next two: the mark is placed on the text the search
  // matched. Placed on the raw text, it lands unseen on a chip or misses a hit
  // the result list showed.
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

  it('keeps mark offsets exact when case and accents are ignored', () => {
    expect(renderRichText('İlk vuruş kalıcı hasar', 'kalıcı')).toEqual([
      { text: 'İlk vuruş ', kind: 'plain', marked: false },
      { text: 'kalıcı', kind: 'plain', marked: true },
      { text: ' hasar', kind: 'plain', marked: false },
    ])
    expect(renderRichText('Can İyileştirme', 'iyilestirme')).toEqual([
      { text: 'Can ', kind: 'plain', marked: false },
      { text: 'İyileştirme', kind: 'plain', marked: true },
    ])
    expect(findMatch('Dégâts physiques', 'degats')).toEqual({ start: 0, end: 6 })
    // Taken apart, both words are ㅅ and ㅎ.
    expect(findMatch('소환', '사회')).toBeNull()
  })
})

describe('findMatch', () => {
  // French and Polish skill text joins some words so, and "pv max" missed them.
  it('finds a phrase whose words a no-break space joins', () => {
    expect(findMatch('10\u00a0% des PV\u00a0max', 'pv max')).toEqual({ start: 9, end: 15 })
  })
})

describe('markRanges', () => {
  const name = 'Team [S9] (Dream) +1'
  const marked = (...queries: string[]) =>
    markRanges(
      name,
      queries.flatMap((query) => findMatch(name, query) ?? []),
    )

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

describe('wordStartTest', () => {
  it('finds a query at the start of a word, and anywhere in a script without spaces', () => {
    const stun = wordStartTest('stun')
    expect(stun('is Stunned for 2s')).toBe(true)
    expect(stun('3 Stapel Rüstungszerschlagung')).toBe(false)
    expect(wordStartTest('眩晕')('使其眩晕2秒')).toBe(true)
    expect(wordStartTest('hp')('チームHP')).toBe(true)
  })
})
