import { nextTick, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  followSavedTeam,
  useArenaPersistence,
  useTeamsPersistence,
} from '@/composables/useGridPersistence'
import { decodeGridStateFromUrl, encodeTeamData } from '@/lib/teams/codec'
import type { TeamModeKey } from '@/lib/teams/modes'
import { canonicalTeamData, type SavedTeam } from '@/lib/teams/savedTeam'
import { Team } from '@/lib/types/team'
import { useCharacterStore } from '@/stores/character'
import { useGrids } from '@/stores/grids'
import { readEnvelope, stubLocalStorage, teamsSlotKey } from '../fixtures/storage'

/* Per-mode ActiveSlot persistence: slot routing, envelope round-trips, and
 * pause semantics. Runs headless: node env + in-memory localStorage stub,
 * SSR flag off so the storage branches execute. */

let storage: Map<string, string>

const FLAGS = () => ({ showPerspective: true, showSkills: false })

describe('useTeamsPersistence', () => {
  beforeEach(() => {
    vi.stubEnv('SSR', false)
    ;({ storage } = stubLocalStorage())
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('flush is inert before startAutosave (degraded page must not overwrite slots)', () => {
    storage.set(teamsSlotKey('3v3'), 'existing-slot')
    const persistence = useTeamsPersistence(ref<TeamModeKey>('3v3'), ref(null), FLAGS)
    persistence.flush()
    expect(storage.get(teamsSlotKey('3v3'))).toBe('existing-slot')
  })

  // Save would otherwise write the older version, or the edited one, back over
  // the newer one.
  it('moves stored boards onto a newer version of their saved team, and unties edited ones', () => {
    const boards = (hex: number): string =>
      canonicalTeamData(encodeTeamData({ boards: [{ m: 'arena1', c: [[1, hex, Team.ALLY]] }] }))!
    const version = (hex: number): SavedTeam => ({
      id: 'x',
      name: 'x',
      mode: '1v1',
      data: boards(hex),
      createdAt: 1,
      updatedAt: 1,
    })

    storage.set(teamsSlotKey('1v1'), JSON.stringify({ data: boards(11), sourceId: 'x' }))
    followSavedTeam(version(11), version(12))
    expect(readEnvelope(storage, '1v1')).toEqual({ data: boards(12), sourceId: 'x' })

    storage.set(teamsSlotKey('1v1'), JSON.stringify({ data: boards(13), sourceId: 'x' }))
    followSavedTeam(version(12), { ...version(12), name: 'renamed' })
    expect(readEnvelope(storage, '1v1')).toEqual({ data: boards(13), sourceId: 'x' })
    followSavedTeam(version(12), version(14))
    expect(readEnvelope(storage, '1v1')).toEqual({ data: boards(13), sourceId: null })
  })

  it('routes flush writes to the live mode slot as { data, sourceId }', () => {
    const mode = ref<TeamModeKey>('3v3')
    const sourceId = ref<string | null>('team-42')
    const persistence = useTeamsPersistence(mode, sourceId, FLAGS)
    persistence.startAutosave()

    persistence.flush()
    const slot = readEnvelope(storage, '3v3')
    expect(Object.keys(slot).sort()).toEqual(['data', 'sourceId'])
    expect(slot.sourceId).toBe('team-42')
    expect(typeof slot.data).toBe('string')
    expect(storage.has(teamsSlotKey('5v5'))).toBe(false)

    mode.value = '5v5'
    sourceId.value = null
    persistence.flush()
    expect(readEnvelope(storage, '5v5').sourceId).toBeNull()
  })

  it('load round-trips the envelope and rejects corrupt slots', () => {
    const mode = ref<TeamModeKey>('1v1')
    const persistence = useTeamsPersistence(mode, ref('abc'), FLAGS)
    persistence.startAutosave()

    const loaded = persistence.load('1v1')
    expect(loaded!.sourceId).toBe('abc')
    expect(loaded!.data).toBe(readEnvelope(storage, '1v1').data)

    expect(persistence.load('3v3')).toBeNull()
    storage.set(teamsSlotKey('3v3'), 'not json')
    expect(persistence.load('3v3')).toBeNull()
    storage.set(teamsSlotKey('3v3'), JSON.stringify({ data: 42, sourceId: null }))
    expect(persistence.load('3v3')).toBeNull()
  })

  it('autosaves board changes to the live slot and pause gates the watcher', async () => {
    const grids = useGrids()
    const character = useCharacterStore()
    grids.setGridCount(1, ['arena1'])

    const mode = ref<TeamModeKey>('1v1')
    const persistence = useTeamsPersistence(mode, ref(null), FLAGS)
    persistence.startAutosave()
    const baseline = readEnvelope(storage, '1v1').data

    character.placeCharacterOnHex(1, 11, Team.ALLY)
    await nextTick()
    const withUnit = readEnvelope(storage, '1v1').data
    expect(withUnit).not.toBe(baseline)

    persistence.setPaused(true)
    character.placeCharacterOnHex(2, 12, Team.ALLY)
    await nextTick()
    expect(readEnvelope(storage, '1v1').data).toBe(withUnit)

    persistence.setPaused(false)
    character.placeCharacterOnHex(3, 13, Team.ALLY)
    await nextTick()
    expect(readEnvelope(storage, '1v1').data).not.toBe(withUnit)
  })
})

describe('useArenaPersistence', () => {
  beforeEach(() => {
    vi.stubEnv('SSR', false)
    ;({ storage } = stubLocalStorage())
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  // A mode map's buffs come back from its list, so a rotation that takes the
  // map off the list leaves no old buffs on the saved board.
  it("saves the board's own buffs, and none while a mode map gives the board its buffs", () => {
    const grids = useGrids()
    const ctx = grids.active!
    grids.moveToMap(ctx, 'preset-sr8')
    grids.arenaPick = { mode: 'gd', map: 'preset-sr8' }
    const persistence = useArenaPersistence(FLAGS)
    const saved = () => decodeGridStateFromUrl(storage.get('stargazer.arena')!)!
    persistence.startAutosave()
    expect(ctx.buffTiles).toEqual([3, 43, 17, 29])
    expect(saved().b).toBeUndefined()

    grids.arenaPick = null
    ctx.setBuffs([{ id: 'swift-shadow', tiles: [3] }])
    persistence.flush()
    expect(saved().b).toEqual([[3, 2]])
  })
})
