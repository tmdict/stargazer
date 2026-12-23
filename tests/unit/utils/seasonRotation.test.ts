import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CURRENT_SEASON } from '@/lib/seasonal'
import { encodeGridStateToUrl } from '@/lib/teams/codec'
import { Team } from '@/lib/types/team'
import { runSeasonRotationPass } from '@/utils/seasonRotation'
import { ARENA_STORAGE_KEY } from '@/utils/storage'
import { stubLocalStorage } from '../fixtures/storage'

const SEASON_KEY = 'stargazer.season'
// The seed runSeasonRotationPass uses for an absent or unreadable marker.
const PRE_MARKER_SEASON = 7

const staleArenaValue = (): string =>
  encodeGridStateToUrl({
    c: [[1, 100, Team.ALLY]],
    s: [[7, 2, Team.ALLY]],
    a: [1, 14],
    d: 6,
  })

let storage: Map<string, string>

beforeEach(() => {
  vi.stubEnv('SSR', false)
  ;({ storage } = stubLocalStorage())
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('seasonRotation', () => {
  it('does nothing when the marker matches the current season', () => {
    storage.set(SEASON_KEY, String(CURRENT_SEASON))
    const value = staleArenaValue()
    storage.set(ARENA_STORAGE_KEY, value)
    expect(runSeasonRotationPass()).toBeNull()
    expect(storage.get(ARENA_STORAGE_KEY)).toBe(value)
  })

  // An absent marker means the device last wrote arena data before the marker
  // shipped, so its autosave holds the pre-marker season's content.
  it('treats an absent marker as the pre-marker season', () => {
    storage.set(ARENA_STORAGE_KEY, staleArenaValue())
    expect(runSeasonRotationPass()).toBe(PRE_MARKER_SEASON)
    expect(storage.get(SEASON_KEY)).toBe(String(CURRENT_SEASON))
  })

  it.each([
    ['seasonal-free', encodeGridStateToUrl({ c: [[1, 100, Team.ALLY]], a: [1, null], d: 6 })],
    ['undecodable', '!!!garbage!!!'],
  ])('leaves a %s autosave as it is and still re-aligns the marker', (_, kept) => {
    storage.set(SEASON_KEY, String(CURRENT_SEASON - 1))
    storage.set(ARENA_STORAGE_KEY, kept)
    expect(runSeasonRotationPass()).toBeNull()
    expect(storage.get(ARENA_STORAGE_KEY)).toBe(kept)
    expect(storage.get(SEASON_KEY)).toBe(String(CURRENT_SEASON))
  })

  it('strips seasonal content on a season flip, and withholds the marker when that write fails, so it retries', () => {
    storage.set(SEASON_KEY, String(CURRENT_SEASON - 1))
    storage.set(ARENA_STORAGE_KEY, staleArenaValue())
    // Only the autosave's write is refused: a marker written then would skip the retry.
    const failing = vi
      .spyOn(globalThis.localStorage, 'setItem')
      .mockImplementation((key: string, value: string) => {
        if (key === ARENA_STORAGE_KEY) throw new Error('quota')
        storage.set(key, value)
      })
    expect(runSeasonRotationPass()).toBeNull()
    expect(storage.get(SEASON_KEY)).toBe(String(CURRENT_SEASON - 1))
    failing.mockRestore()
    // The return value names the stripped season, the page banner's cue.
    expect(runSeasonRotationPass()).toBe(CURRENT_SEASON - 1)
    expect(storage.get(SEASON_KEY)).toBe(String(CURRENT_SEASON))
    // Phantimal gone, seasonal artifact nulled, permanent artifact + hero +
    // display flags intact.
    expect(storage.get(ARENA_STORAGE_KEY)).toBe(
      encodeGridStateToUrl({ c: [[1, 100, Team.ALLY]], a: [1, null], d: 6 }),
    )
  })
})
