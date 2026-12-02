import { effectScope, nextTick, shallowRef, type EffectScope } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { useSavedTeamSearch, type SearchPick } from '@/composables/useSavedTeamSearch'
import { encodeTeamData } from '@/lib/teams/codec'
import type { TeamModeKey } from '@/lib/teams/modes'
import { lineupArtifactKey, lineupHeroKey } from '@/lib/teams/preview'
import type { SavedTeam } from '@/lib/teams/savedTeam'
import { Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'
import { loadSkillLocale } from '@/utils/skillLocale'
import { GUNNAR } from '../fixtures/characters'

/* Runs over the real hero and artifact lists and the en name index. Rolan and
 * Alsa are the fielded heroes; Rowan and Aliceth share their prefixes but sit
 * on no team, so they prove the suggestion pool is the teams, not the hero
 * list. Gunnar shares records with Rolan but never a lineup, and Duo's enemy
 * side mirrors Rolan outside the Rolan + Alsa lineup. */

const ROLAN = 121
const ALSA = 48
const BLAZING = 4

// A board's ally ids, its enemy ids, then its ally and enemy artifacts.
type Board = [ally: number[], enemy?: number[], artifacts?: (number | null)[]]

const side = (ids: number[], team: Team, firstHex: number): [number, number, Team][] =>
  ids.map((id, i) => [firstHex + i, id, team])

const team = (name: string, ...boards: Board[]): SavedTeam => {
  const mode: TeamModeKey = boards.length === 1 ? '1v1' : '3v3'
  return {
    id: name,
    name,
    mode,
    data: encodeTeamData({
      boards: boards.map(([ally, enemy = [], artifacts]) => ({
        m: 'arena1',
        c: [...side(ally, Team.ALLY, 1), ...side(enemy, Team.ENEMY, 30)],
        ...(artifacts ? { a: artifacts } : {}),
      })),
      mode,
    }),
    createdAt: 0,
    updatedAt: 0,
  }
}

const TEAMS = [
  team('Duo', [[ROLAN, ALSA], [ROLAN]]),
  team('Solo', [[ROLAN]]),
  team('Alsa squad', [[ALSA]]),
  team('Split sides', [[ROLAN], [GUNNAR]]),
  team('Split boards', [[ROLAN]], [[GUNNAR]]),
  team('Empty', [[]]),
]

type Search = ReturnType<typeof useSavedTeamSearch>

const names = (search: Search): string[] => search.results.value.map(({ team }) => team.name)
const slugs = (picks: readonly SearchPick[]): string[] => picks.map(({ slug }) => slug)
const ringed = (search: Search, index: number): ReadonlySet<string> =>
  search.results.value[index]!.highlights!
const hero = (slug: string) => ({ kind: 'hero' as const, slug })
const text = (slug: string) => ({ kind: 'text' as const, slug })
const ally = (slug: string, board = 0): string => lineupHeroKey(board, Team.ALLY, slug)
const enemy = (slug: string): string => lineupHeroKey(0, Team.ENEMY, slug)

let scope: EffectScope

const setup = (teams: () => readonly SavedTeam[] = () => TEAMS): Search =>
  scope.run(() => useSavedTeamSearch(teams))!

// The text filter waits out the typing debounce; a pick or a clear does not.
const type = async (search: Search, text: string): Promise<void> => {
  search.query.value = text
  await nextTick()
  vi.advanceTimersByTime(200)
}

beforeAll(async () => {
  await loadSkillLocale('en')
})

beforeEach(() => {
  setActivePinia(createPinia())
  useGameDataStore().initializeContentData()
  scope = effectScope()
  vi.useFakeTimers()
})

afterEach(() => {
  scope.stop()
  vi.useRealTimers()
})

describe('useSavedTeamSearch suggestions', () => {
  it('lists the heroes the text matches among the teams the pills leave', () => {
    const search = setup()
    search.query.value = 'r'
    expect(search.suggestions.value).toEqual([])
    search.query.value = 'ro'
    expect(search.suggestions.value).toEqual([{ kind: 'hero', slug: 'rolan', label: 'Rolan' }])
    search.query.value = 'ali'
    expect(search.suggestions.value).toEqual([])

    search.addPick(hero('rolan'))
    expect(search.query.value).toBe('')
    expect(search.picks.value).toEqual([{ kind: 'hero', slug: 'rolan', label: 'Rolan' }])
    // A picked hero leaves the list; Alsa stays because Duo fields both.
    search.query.value = 'ro'
    expect(search.suggestions.value).toEqual([])
    search.query.value = 'al'
    expect(slugs(search.suggestions.value)).toEqual(['alsa'])

    search.addPick(hero('alsa'))
    search.query.value = 'al'
    expect(search.suggestions.value).toEqual([])
    search.removePick(hero('alsa'))
    expect(slugs(search.suggestions.value)).toEqual(['alsa'])
  })

  it('offers only heroes sharing a lineup with every pill', () => {
    const search = setup()
    search.query.value = 'gu'
    expect(slugs(search.suggestions.value)).toEqual(['gunnar'])

    search.addPick(hero('rolan'))
    search.query.value = 'gu'
    expect(search.suggestions.value).toEqual([])
  })
})

describe('useSavedTeamSearch results', () => {
  it('keeps only the teams fielding every pill hero and rings those heroes', () => {
    const search = setup()
    expect(names(search)).toEqual([
      'Duo',
      'Solo',
      'Alsa squad',
      'Split sides',
      'Split boards',
      'Empty',
    ])
    expect(search.results.value[0]!.highlights).toBeUndefined()

    search.addPick(hero('rolan'))
    expect(names(search)).toEqual(['Duo', 'Solo', 'Split sides', 'Split boards'])
    expect(ringed(search, 0)).toEqual(new Set([ally('rolan'), enemy('rolan')]))

    // The mirrored enemy Rolan leaves the rings once only the ally side matches.
    search.addPick(hero('alsa'))
    expect(names(search)).toEqual(['Duo'])
    expect(ringed(search, 0)).toEqual(new Set([ally('rolan'), ally('alsa')]))

    search.clear()
    expect(search.picks.value).toEqual([])
    expect(names(search)).toHaveLength(TEAMS.length)
  })

  it('pairs heroes only within one lineup, by pill or by text', async () => {
    const search = setup()
    search.addPick(hero('gunnar'))
    expect(names(search)).toEqual(['Split sides', 'Split boards'])
    expect(ringed(search, 1)).toEqual(new Set([ally('gunnar', 1)]))

    await type(search, 'rol')
    expect(names(search)).toEqual([])
    search.addPick(hero('rolan'))
    expect(names(search)).toEqual([])
  })

  it('applies the text on top of the pills, by name or by hero', async () => {
    const search = setup()
    search.addPick(hero('alsa'))
    await type(search, 'squad')
    expect(names(search)).toEqual(['Alsa squad'])
    expect(search.results.value[0]!.name).toEqual([
      { text: 'Alsa ', marked: false },
      { text: 'squad', marked: true },
    ])

    await type(search, 'rol')
    expect(names(search)).toEqual(['Duo'])
    expect(ringed(search, 0)).toEqual(new Set([ally('alsa'), ally('rolan')]))
  })

  it('needs every kept text and the typed text to match, each by name or by hero', async () => {
    const search = setup()
    search.addPick(text('split'))
    search.addPick(text(' SPLIT '))
    search.addPick(text('  '))
    expect(slugs(search.picks.value)).toEqual(['split'])
    expect(names(search)).toEqual(['Split sides', 'Split boards'])

    // Kept texts need not sit together in the name.
    search.addPick(text('ds'))
    expect(names(search)).toEqual(['Split boards'])
    expect(search.results.value[0]!.name).toEqual([
      { text: 'Split', marked: true },
      { text: ' boar', marked: false },
      { text: 'ds', marked: true },
    ])
    search.removePick(text('ds'))

    // A kept text that names a hero keeps the teams fielding it and rings it.
    search.addPick(text('gun'))
    expect(names(search)).toEqual(['Split sides', 'Split boards'])
    expect(ringed(search, 1)).toEqual(new Set([ally('gunnar', 1)]))

    await type(search, 'sides')
    expect(names(search)).toEqual(['Split sides'])
  })

  it('suggests only from the teams the kept texts leave', () => {
    const search = setup()
    search.addPick(text('squad'))
    search.query.value = 'ro'
    expect(search.suggestions.value).toEqual([])
    search.query.value = 'al'
    expect(slugs(search.suggestions.value)).toEqual(['alsa'])
  })

  // Rolan and Gunnar share records but no lineup, so a Gunnar pill would
  // leave the kept text without its Rolan.
  it('offers no hero whose pill would leave a kept text unmatched', () => {
    const search = setup()
    search.addPick(text('rol'))
    expect(names(search)).toEqual(['Duo', 'Solo', 'Split sides', 'Split boards'])
    search.query.value = 'gu'
    expect(search.suggestions.value).toEqual([])
    search.query.value = 'al'
    expect(slugs(search.suggestions.value)).toEqual(['alsa'])
  })

  it('matches an artifact within one lineup, by pick or by text, and rings it', async () => {
    const search = setup(() => [
      team('Ally Blazing', [[ROLAN], [], [BLAZING, null]]),
      team('Enemy Blazing', [[ROLAN], [ALSA], [null, BLAZING]]),
      team('Bare', [[ROLAN]]),
    ])
    search.query.value = 'blaz'
    expect(search.suggestions.value).toEqual([
      { kind: 'artifact', slug: 'blazing', label: 'Blazing' },
    ])
    search.addPick({ kind: 'artifact', slug: 'blazing' })
    expect(names(search)).toEqual(['Ally Blazing', 'Enemy Blazing'])
    expect(ringed(search, 1)).toEqual(new Set([lineupArtifactKey(0, Team.ENEMY)]))

    // Rolan fields Blazing only where both stand on the ally side.
    search.addPick(hero('rolan'))
    expect(names(search)).toEqual(['Ally Blazing'])
    expect(ringed(search, 0)).toEqual(new Set([ally('rolan'), lineupArtifactKey(0, Team.ALLY)]))

    search.clear()
    await type(search, 'blaz')
    expect(names(search)).toEqual(['Ally Blazing', 'Enemy Blazing'])
    expect(ringed(search, 0)).toEqual(new Set([lineupArtifactKey(0, Team.ALLY)]))
  })

  it('hands a card the same ring set across a filter pass', () => {
    const source = shallowRef(TEAMS)
    const search = setup(() => source.value)
    search.addPick(hero('rolan'))
    const rings = ringed(search, 0)

    source.value = [...TEAMS].reverse()
    expect(names(search)).toEqual(['Split boards', 'Split sides', 'Solo', 'Duo'])
    expect(ringed(search, 3)).toBe(rings)
  })
})
