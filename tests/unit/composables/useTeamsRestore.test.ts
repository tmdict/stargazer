import { nextTick, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { type ActiveSlot } from '@/composables/useGridPersistence'
import { useSeasonNotice } from '@/composables/useSeasonNotice'
import { useTeamsRestore } from '@/composables/useTeamsRestore'
import { DEFAULT_MAP_KEY } from '@/lib/maps'
import { CURRENT_SEASON } from '@/lib/seasonal'
import {
  decodeTeamData,
  encodeGridStateToUrl,
  encodeMultiGridStateToLinkUrl,
  encodeTeamData,
} from '@/lib/teams/codec'
import { packDisplayFlags, type DisplayFlags } from '@/lib/teams/gridStateSerializer'
import { TEAM_VARIANTS } from '@/lib/teams/modes'
import { teamVariant } from '@/lib/teams/preview'
import { canonicalTeamData } from '@/lib/teams/savedTeam'
import { Team } from '@/lib/types/team'
import { useCharacterStore } from '@/stores/character'
import { useGrids } from '@/stores/grids'
import { readEnvelope, stubLocalStorage, teamsSlotKey } from '../fixtures/storage'

/* The mode-switch regression suite: per-mode slot isolation (one mode's edits
 * must never overwrite another mode's save), the type switch and New on top
 * of the single 5v5 slot, plus the ?g= ingress routing by mode. Headless: node
 * env, in-memory localStorage, SSR off. */

let storage: Map<string, string>

beforeEach(() => {
  vi.stubEnv('SSR', false)
  ;({ storage } = stubLocalStorage())
  // Module singleton: a notice raised in one test must not leak into the next.
  useSeasonNotice().dismiss()
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

const decodeBoards = (encoded: string) => decodeTeamData(encoded)!

const currentMaps = (grids: ReturnType<typeof useGrids>): string[] =>
  grids.contexts.map((ctx) => ctx.currentMap)

interface Harness {
  restore: ReturnType<typeof useTeamsRestore>
  grids: ReturnType<typeof useGrids>
  character: ReturnType<typeof useCharacterStore>
  flags: DisplayFlags
  wrapBoards: ReturnType<typeof ref<boolean>>
  inverted: ReturnType<typeof ref<boolean>>
}

function createHarness(resolveSourceId?: (id: string | null) => string | null): Harness {
  setActivePinia(createPinia())
  const grids = useGrids()
  const character = useCharacterStore()
  const flags: DisplayFlags = { showSkills: true, wrap: false }
  const wrapBoards = ref(false)
  const inverted = ref(false)
  const restore = useTeamsRestore({
    getFlags: () => ({ ...flags, wrap: wrapBoards.value, inverted: inverted.value }),
    applyFlags: (next) => {
      Object.assign(flags, next)
      wrapBoards.value = next.wrap
      inverted.value = next.inverted
    },
    resolveSourceId,
  })
  return { restore, grids, character, flags, wrapBoards, inverted }
}

describe('useTeamsRestore', () => {
  it('initialize without link or slots builds the default mode on its initial type', () => {
    const { restore, grids } = createHarness()
    const result = restore.initialize(null)
    expect(result).toEqual({ linkLoaded: false, linkFailed: false })
    expect(restore.activeMode.value).toBe('5v5')
    expect(grids.contexts).toHaveLength(5)
    expect(currentMaps(grids)).toEqual(TEAM_VARIANTS.sl.maps)
    expect(restore.variant.value).toBe('sl')
    expect(storage.get('stargazer.teams.mode')).toBe('5v5')
    expect(readEnvelope(storage, '5v5').sourceId).toBeNull()
  })

  it('REGRESSION: per-mode edits survive round-trips through other modes', async () => {
    const { restore, grids, character } = createHarness()
    restore.initialize(null)

    // Edit the 5v5 boards: one ally on board 0, one on board 2.
    grids.setActive(0)
    expect(character.placeCharacterOnHex(1, 11, Team.ALLY)).toBe(true)
    grids.setActive(2)
    expect(character.placeCharacterOnHex(4, 12, Team.ALLY)).toBe(true)
    await nextTick() // let autosave mirror the edits
    const savedFive = readEnvelope(storage, '5v5').data

    // Switch to 3v3: clean slate on Guild Duel, correct shape, 5v5 slot untouched.
    restore.switchMode('3v3')
    expect(grids.contexts).toHaveLength(3)
    expect(currentMaps(grids)).toEqual(TEAM_VARIANTS.gd.maps)
    expect(restore.variant.value).toBe('gd')
    const fiveBoards = decodeBoards(readEnvelope(storage, '5v5').data)
    expect(fiveBoards.boards[0]!.c).toEqual([[1, 11, Team.ALLY]])
    expect(fiveBoards.boards[2]!.c).toEqual([[4, 12, Team.ALLY]])
    const threeBoards = decodeBoards(readEnvelope(storage, '3v3').data)
    expect(threeBoards.boards.every((b) => !b.c)).toBe(true)

    // Edit 3v3 (board 0 is arena1, so the hex is placeable), then bounce
    // through the other mode and back.
    grids.setActive(0)
    expect(character.placeCharacterOnHex(3, 13, Team.ALLY)).toBe(true)
    await nextTick()
    restore.switchMode('1v1')
    restore.switchMode('5v5')

    // 5v5 restored byte-identical to its pre-switch snapshot.
    expect(readEnvelope(storage, '5v5').data).toBe(savedFive)
    expect(grids.contexts).toHaveLength(5)

    // 3v3 kept its own edit.
    restore.switchMode('3v3')
    const threeAfter = decodeBoards(readEnvelope(storage, '3v3').data)
    expect(threeAfter.boards[0]!.c).toEqual([[3, 13, Team.ALLY]])
  })

  it('keeps boards the browser refused to store through a switch of mode and back', async () => {
    const { restore, character } = createHarness()
    restore.initialize(null)
    const refuse = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    character.placeCharacterOnHex(1, 11, Team.ALLY)
    await nextTick()
    restore.switchMode('1v1')
    restore.switchMode('5v5')
    expect(decodeBoards(restore.snapshot()).boards[0]!.c).toEqual([[1, 11, Team.ALLY]])

    // The boards kept in memory last as long as the page: let them go.
    refuse.mockRestore()
    restore.switchMode('1v1')
    restore.switchMode('3v3')
  })

  it('writes nothing over what another tab stored since, when its own boards are unchanged', () => {
    const { restore } = createHarness()
    restore.initialize(null)
    restore.switchMode('1v1')
    const theirs = JSON.stringify({ data: encode1v1WithUnit(), sourceId: null })
    storage.set(teamsSlotKey('1v1'), theirs)
    restore.switchMode('3v3')
    expect(storage.get(teamsSlotKey('1v1'))).toBe(theirs)
  })

  it('switchVariant moves every board onto the chosen list, keeping heroes and provenance', async () => {
    const { restore, grids, character } = createHarness()
    restore.initialize(null)
    restore.sourceId.value = 'team-sl'
    grids.setActive(0)
    character.placeCharacterOnHex(1, 11, Team.ALLY)
    // Board 1 stands on SR11, board 2 on SR9: ally tile 3 is on arena1
    // too, ally tile 25 is not.
    grids.setActive(1)
    character.placeCharacterOnHex(3, 12, Team.ALLY)
    grids.setActive(2)
    character.placeCharacterOnHex(25, 13, Team.ALLY)

    restore.switchVariant('default')
    expect(currentMaps(grids)).toEqual(Array<string>(5).fill(DEFAULT_MAP_KEY))
    expect(restore.variant.value).toBe('default')
    expect(restore.sourceId.value).toBe('team-sl')
    await nextTick()
    const slot = readEnvelope(storage, '5v5')
    expect(slot.sourceId).toBe('team-sl')
    const boards = decodeBoards(slot.data).boards
    expect(boards[0]!.c).toEqual([[1, 11, Team.ALLY]])
    expect(boards[1]!.c).toEqual([[3, 12, Team.ALLY]])
    const [moved] = boards[2]!.c!
    expect(moved!.slice(1)).toEqual([13, Team.ALLY])
    expect(moved![0]).not.toBe(25)

    restore.switchVariant('sl')
    expect(currentMaps(grids)).toEqual(TEAM_VARIANTS.sl.maps)
    expect(restore.variant.value).toBe('sl')
    expect(decodeBoards(restore.snapshot()).boards[1]!.c).toEqual([[3, 12, Team.ALLY]])
  })

  it('slot restore ignores stored display flags entirely (device prefs win)', () => {
    const { restore, flags, inverted, wrapBoards } = createHarness()
    storage.set(
      teamsSlotKey('3v3'),
      JSON.stringify({
        data: encodeTeamData({
          boards: [{ m: 'arena1' }, { m: 'arena1' }, { m: 'arena1' }],
          mode: '3v3',
          d: packDisplayFlags({ showSkills: false, teamView: true, inverted: true }),
        }),
        sourceId: null,
      } satisfies ActiveSlot),
    )
    restore.initialize(null)
    restore.switchMode('3v3')
    expect(flags.showSkills).toBe(true)
    expect(flags.teamView).toBeUndefined()
    expect(inverted.value).toBe(false)
    expect(wrapBoards.value).toBe(false)
  })

  it('raises the season notice when a quiet slot restore strips retired content', () => {
    const { restore, grids } = createHarness()
    const { season } = useSeasonNotice()
    storage.set(
      teamsSlotKey('3v3'),
      JSON.stringify({
        data: encodeTeamData({
          boards: [
            { m: 'arena1', a: [7, null], s: [[7, 2, Team.ALLY]] },
            { m: 'arena1' },
            { m: 'arena1' },
          ],
          mode: '3v3',
          season: CURRENT_SEASON - 1,
        }),
        sourceId: null,
      } satisfies ActiveSlot),
    )
    restore.initialize(null)
    expect(season.value).toBeNull()
    restore.switchMode('3v3')
    expect(season.value).toBe(CURRENT_SEASON - 1)
    expect(grids.contexts[0]!.artifacts.ally).toBeNull()
  })

  it('ingress: a shared link adopts all display flags', () => {
    const { restore, flags, inverted } = createHarness()
    const link = encodeMultiGridStateToLinkUrl({
      boards: [{ m: 'arena1' }],
      mode: '1v1',
      d: packDisplayFlags({ showSkills: false, inverted: true }),
    })
    restore.initialize(link)
    expect(flags.showSkills).toBe(false)
    expect(inverted.value).toBe(true)
  })

  it('ingress: an arena-mode payload is a wrong-page link and falls back', () => {
    const { restore } = createHarness()
    const result = restore.initialize(encodeGridStateToUrl({ c: [[1, 11, Team.ALLY]], d: 0 }))
    expect(result).toEqual({ linkLoaded: false, linkFailed: true })
    expect(restore.activeMode.value).toBe('5v5')
  })

  it('normalizes stale sourceIds through the resolver at slot adoption', () => {
    const resolver = (id: string | null) => (id === 'alive' ? id : null)
    const { restore } = createHarness(resolver)
    storage.set(
      teamsSlotKey('3v3'),
      JSON.stringify({
        data: encode3v3Empty(),
        sourceId: 'dead',
      } satisfies ActiveSlot),
    )
    restore.initialize(null)
    restore.switchMode('3v3')
    expect(restore.sourceId.value).toBeNull()
  })

  it('ingress: an invalid link falls back to the saved slot and reports failure', async () => {
    // Seed a 5v5 slot with an edit via a first session.
    {
      const { restore, grids, character } = createHarness()
      restore.initialize(null)
      grids.setActive(0)
      character.placeCharacterOnHex(1, 11, Team.ALLY)
      await nextTick()
    }
    const saved = readEnvelope(storage, '5v5').data

    const { restore } = createHarness()
    const result = restore.initialize('!!!not-a-payload!!!')
    expect(result).toEqual({ linkLoaded: false, linkFailed: true })
    expect(restore.activeMode.value).toBe('5v5')
    expect(readEnvelope(storage, '5v5').data).toBe(saved)
  })

  it('a shared link overwrites the routed mode slot with sourceId null', () => {
    const { restore } = createHarness()
    storage.set(
      teamsSlotKey('1v1'),
      JSON.stringify({
        data: encode1v1WithUnit(),
        sourceId: 'team-1',
      } satisfies ActiveSlot),
    )
    const link = encodeMultiGridStateToLinkUrl({ boards: [{ m: 'arena4' }], mode: '1v1', d: 0 })
    restore.initialize(link)
    expect(restore.activeMode.value).toBe('1v1')
    expect(restore.sourceId.value).toBeNull()
    const slot = readEnvelope(storage, '1v1')
    expect(slot.sourceId).toBeNull()
    expect(decodeBoards(slot.data).boards[0]!.m).toBe('arena4')
  })
})

const encode3v3Empty = (): string =>
  encodeTeamData({
    boards: [{ m: 'arena1' }, { m: 'arena1' }, { m: 'arena1' }],
    mode: '3v3',
  })

const encode1v1WithUnit = (): string =>
  encodeTeamData({ boards: [{ m: 'arena1', c: [[1, 11, Team.ALLY]] }], mode: '1v1' })

describe('useTeamsRestore + saved teams (provenance and canonical compare)', () => {
  it('applyTeamData switches mode, applies content, and adopts provenance', () => {
    // The unit lands on a non-placeable hex of arena3; restore warns and skips it.
    const { restore, grids } = createHarness()
    restore.initialize(null)
    expect(restore.activeMode.value).toBe('5v5')

    const data = canonicalTeamData(
      encodeTeamData({
        boards: [{ m: 'arena3', c: [[1, 11, Team.ALLY]] }],
        mode: '1v1',
      }),
    )!
    expect(restore.applyTeamData('1v1', data, 'team-9')).toBe(true)
    expect(restore.activeMode.value).toBe('1v1')
    expect(grids.contexts).toHaveLength(1)
    expect(grids.contexts[0]!.currentMap).toBe('arena3')
    expect(restore.sourceId.value).toBe('team-9')
    expect(readEnvelope(storage, '1v1').sourceId).toBe('team-9')
  })

  it('newTeam rebuilds a mode without types on its default map and detaches provenance', () => {
    const { restore, grids } = createHarness()
    restore.initialize(null)
    const data = canonicalTeamData(
      encodeTeamData({
        boards: [{ m: 'arena3', c: [[1, 11, Team.ALLY]] }],
        mode: '1v1',
      }),
    )!
    restore.applyTeamData('1v1', data, 'team-9')
    expect(restore.sourceId.value).toBe('team-9')

    restore.newTeam()
    expect(restore.activeMode.value).toBe('1v1')
    expect(grids.contexts).toHaveLength(1)
    expect(grids.contexts[0]!.currentMap).toBe('arena1')
    expect(restore.sourceId.value).toBeNull()
    // The slot mirrors the fresh boards, so a reload cannot resurrect the tie.
    const slot = readEnvelope(storage, '1v1')
    expect(slot.sourceId).toBeNull()
    expect(decodeBoards(slot.data).boards[0]!.c).toBeUndefined()
  })

  it('newTeam keeps the matched type and falls back to the initial type on custom maps', async () => {
    const { restore, grids, character } = createHarness()
    restore.initialize(null)
    restore.switchVariant('default')
    grids.setActive(0)
    expect(character.placeCharacterOnHex(1, 11, Team.ALLY)).toBe(true)
    await nextTick()

    restore.newTeam()
    expect(currentMaps(grids)).toEqual(Array<string>(5).fill(DEFAULT_MAP_KEY))
    expect(restore.variant.value).toBe('default')
    expect(decodeBoards(restore.snapshot()).boards[0]!.c).toBeUndefined()

    grids.contexts[1]!.switchMap('arena3')
    expect(restore.variant.value).toBeNull()
    restore.newTeam()
    expect(currentMaps(grids)).toEqual(TEAM_VARIANTS.sl.maps)
    expect(restore.variant.value).toBe('sl')
  })

  // A hand-crafted record whose boards carry no map key: canonicalization
  // fills the key through the restore's own rule (tiles, else the default
  // map), so the record chip and the live picker read the same maps.
  it('a key-less record canonicalizes and restores onto the same maps', () => {
    const { restore, grids } = createHarness()
    restore.initialize(null)
    restore.switchMode('1v1')
    grids.contexts[0]!.switchMap('arena2')
    const arena2Tiles = decodeBoards(restore.snapshot()).boards[0]!.t!
    expect(arena2Tiles.length).toBeGreaterThan(0)

    const crafted = encodeTeamData({ boards: [{ t: arena2Tiles }, {}, {}], mode: '3v3' })
    const canonical = canonicalTeamData(crafted)!
    expect(decodeBoards(canonical).boards.map((b) => b.m)).toEqual(['arena2', 'arena1', 'arena1'])
    expect(teamVariant(canonical)).toBeNull()

    expect(restore.applyTeamData('3v3', canonical, 'crafted')).toBe(true)
    expect(currentMaps(grids)).toEqual(['arena2', 'arena1', 'arena1'])
    expect(restore.variant.value).toBe(teamVariant(canonical))
  })

  it('applyTeamData with corrupt data falls back to the initial boards and clears provenance', () => {
    const { restore, grids } = createHarness()
    restore.initialize(null)
    expect(restore.applyTeamData('3v3', '!!!corrupt!!!', 'team-1')).toBe(false)
    expect(restore.activeMode.value).toBe('3v3')
    expect(grids.contexts).toHaveLength(3)
    expect(currentMaps(grids)).toEqual(TEAM_VARIANTS.gd.maps)
    expect(restore.sourceId.value).toBeNull()
  })
})
