import { describe, expect, it } from 'vitest'

import { encodeTeamData } from '@/lib/teams/codec'
import type { MultiGridState } from '@/lib/teams/gridStateSerializer'
import { teamHasSynergy, teamPreviewBoards } from '@/lib/teams/preview'
import { Team } from '@/lib/types/team'

const encode = (state: MultiGridState): string => encodeTeamData(state)

describe('teamHasSynergy', () => {
  it('is true when any board fields a synergy hero, not only its companion', () => {
    const withRow = (y: number[]): string =>
      encodeTeamData({ boards: [{ m: 'arena1' }, { m: 'arena1', y: [y] }], mode: '2v2' })
    expect(teamHasSynergy(withRow([6, 16, Team.ALLY]))).toBe(true)
    expect(teamHasSynergy(withRow([6, 10016, Team.ALLY]))).toBe(false)
  })
})

describe('teamPreviewBoards', () => {
  it('leaves out the out-of-band ids a restore drops', () => {
    const boards = teamPreviewBoards(
      encode({
        boards: [
          {
            m: 'arena1',
            c: [
              [1, 11, Team.ALLY],
              [2, 200050, Team.ALLY],
            ],
            y: [[3, 100005, Team.ALLY]],
          },
        ],
        mode: '1v1',
      }),
    )
    expect(boards?.[0]?.units).toEqual([{ hexId: 1, team: Team.ALLY, characterId: 11 }])
  })
})
