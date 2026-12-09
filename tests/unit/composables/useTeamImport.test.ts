import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { shotMapIndex, shotWinner, type ImportShot } from '@/composables/useTeamImport'
import { toPhantimalId } from '@/lib/characters/phantimal'
import { COMPANION_ID_OFFSET } from '@/lib/characters/unitIds'
import { DESCRIPTOR_LENGTH } from '@/lib/import/card/heroes'
import { readLearnedIcons } from '@/lib/import/learned'
import type { FormationReading } from '@/lib/import/screens/formation/types'
import type { ReplayReading } from '@/lib/import/screens/replay/types'
import { TEAM_VARIANTS } from '@/lib/teams/modes'
import { FakeWorker, file, stubImportBrowser } from '../fixtures/importBrowser'
import { stubLocalStorage } from '../fixtures/storage'
import { holdTeamImport, leaveTeamImport, readyShot } from '../fixtures/teamImport'

const shot = (): ImportShot =>
  readyShot('sample', 'result', {
    mapIndex: 3,
    mapCount: 5,
    winner: 1,
    mapResults: [1, null, null, 1, null],
    warnings: [],
    artifacts: {
      1: {
        card: { width: 1, height: 1, data: new Uint8ClampedArray(4) },
        candidates: [{ artifactId: 8, score: 0.5 }],
        margin: 0.1,
        sure: true,
      },
      2: null,
    },
    sides: {
      1: [
        {
          box: { x: 0, y: 0, w: 10, h: 10 },
          card: { width: 1, height: 1, data: new Uint8ClampedArray(4) },
          descriptor: new Float32Array(1),
          candidates: [{ characterId: 5, score: 0.8, learned: false, costume: false }],
          recognised: true,
          sure: true,
          margin: 0.3,
          paragon: { level: 4, score: 0.8, runnerUp: 0.2, sure: true },
          refinement: { level: 0, family: 'white', full: true, sure: true },
        },
      ],
      2: [],
    },
  })

const hold = () =>
  holdTeamImport(
    () => '5v5',
    () => null,
  )

beforeEach(() => setActivePinia(createPinia()))

afterEach(() => {
  hold().forgetLearned()
  leaveTeamImport()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('learning from corrections', () => {
  it('teaches an unsure cell, replaces the lesson on a second pick, and takes it back', () => {
    vi.stubEnv('SSR', false)
    const { storage } = stubLocalStorage()
    const api = hold()
    const learnedIds = (): number[] =>
      readLearnedIcons(JSON.parse(storage.get('stargazer.import.learned') ?? 'null')).map(
        (i) => i.characterId,
      )
    const sample = shot()
    const cell = sample.reading!.sides[1][0]!
    cell.sure = false
    // Its level is in doubt, but its frame match is good.
    cell.paragon = { ...cell.paragon, runnerUp: 0.79, sure: false }
    cell.descriptor = new Float32Array(DESCRIPTOR_LENGTH).fill(0.02)
    api.shots.value = [sample]
    api.setHero('sample', 1, 0, 7)
    expect(learnedIds()).toEqual([7])
    api.setHero('sample', 1, 0, 9)
    expect(learnedIds()).toEqual([9])
    api.setHero('sample', 1, 0, 5)
    expect(learnedIds()).toEqual([])
    expect(api.learnedCount.value).toBe(0)
  })

  it('never teaches a sure cell or one whose frame match was doubtful', () => {
    const api = hold()
    const sample = shot()
    const cell = sample.reading!.sides[1][0]!
    cell.descriptor = new Float32Array(DESCRIPTOR_LENGTH).fill(0.02)
    api.shots.value = [sample]
    api.setHero('sample', 1, 0, 7)
    cell.sure = false
    cell.paragon = { ...cell.paragon, score: 0.45, sure: false }
    api.setHero('sample', 1, 0, 9)
    expect(api.learnedCount.value).toBe(0)
  })
})

describe('shot map and winner', () => {
  it('derives the map from the choice, else the strip within the mode, else the sole board', () => {
    const s = shot()
    expect(shotMapIndex(s, 5)).toBe(3)
    expect(shotMapIndex(s, 3)).toBeNull()
    expect(shotMapIndex(s, 1)).toBe(0)
    expect(shotWinner(s)).toBe(1)

    const api = hold()
    api.shots.value = [s]
    api.setMap('sample', 1)
    api.setWinner('sample', 2)
    expect(shotMapIndex(s, 5)).toBe(1)
    expect(shotWinner(s)).toBe(2)
    api.setMap('sample', null)
    api.setWinner('sample', null)
    expect(shotMapIndex(s, 5)).toBeNull()
    expect(shotWinner(s)).toBeNull()
  })

  it('keeps a map chosen before the reading arrived', () => {
    const s: ImportShot = { ...shot(), reading: null, status: 'reading' }
    const api = hold()
    api.shots.value = [s]
    api.setMap('sample', 2)
    s.reading = shot().reading
    expect(shotMapIndex(s, 5)).toBe(2)
  })
})

describe('board sides', () => {
  it('turns Swap sides off when the shots go', () => {
    const api = hold()
    api.shots.value = [shot()]
    api.swapSides.value = true
    api.clearImport()
    expect(api.swapSides.value).toBe(false)
  })

  it('sets Swap sides from the formation shots and leaves it to the user after', async () => {
    const api = hold()
    const result = shot()
    // The Ally column's hero on the enemy half: the match is swapped.
    const formation: FormationReading = {
      ...result.reading!,
      size: { width: 640, height: 760 },
      board: { scale: 46, x: 0, y: 0, support: 0.7 },
      side: 2,
      tiles: [],
      unclear: [],
      units: [
        {
          hexId: 40,
          ring: { x: 0, y: 0, radius: 1 },
          score: 1,
          candidates: [{ characterId: 5, score: 0.9, learned: false, costume: false }],
          card: { width: 1, height: 1, data: new Uint8ClampedArray(4) },
        },
      ],
    }
    api.shots.value = [
      result,
      { ...shot(), id: 'formation', kind: 'formation', reading: formation },
    ]
    await nextTick()
    expect(api.formationSwap.value).toBe(true)
    expect(api.swapSides.value).toBe(true)
    expect(api.plan.value.boards[3]!.sides[2]!.mains.map((unit) => unit.unitId)).toEqual([5])

    // The swap starts the portrait corrections over and keeps the tile picks.
    api.setUnit('formation', 0, 5)
    api.setTilePick('formation', 2, 41, 6)
    api.swapSides.value = false
    await nextTick()
    expect(api.swapSides.value).toBe(false)
    expect(api.shots.value[1]!.unitOverrides).toEqual({})
    expect(api.shots.value[1]!.tilePicks).toEqual({ 2: { 41: 6 } })
    // With the shots unable to tell, the choice stays.
    api.shots.value = [result]
    await nextTick()
    expect(api.swapSides.value).toBe(false)
  })
})

describe('a match import', () => {
  it('leaves out a formation shot when the only result shot failed to read', () => {
    const api = hold()
    const result = shot()
    const unit = {
      hexId: 1,
      ring: { x: 0, y: 0, radius: 1 },
      score: 1,
      candidates: [{ characterId: 5, score: 0.9, learned: false, costume: false }],
      card: { width: 1, height: 1, data: new Uint8ClampedArray(4) },
    }
    const formation: FormationReading = {
      ...result.reading!,
      mapIndex: 0,
      size: { width: 640, height: 760 },
      board: { scale: 46, x: 0, y: 0, support: 0.7 },
      side: 1,
      tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 16],
      unclear: [],
      units: [unit],
    }
    api.shots.value = [
      { ...result, id: 'unread', status: 'failed', error: 'read', reading: null },
      { ...shot(), id: 'formation', kind: 'formation', reading: formation },
    ]
    // Read alone, the formation shot would place its own cards' heroes.
    expect(api.plan.value.boards[0]).toBeNull()
    expect(api.plan.value.issues).toContainEqual({
      kind: 'formation-unused',
      team: 1,
      mapIndex: 0,
    })
  })
})

describe('replay tile picks', () => {
  it('moves a unit picked for another tile and replaces what a tile held', () => {
    const api = hold()
    api.shots.value = [{ ...shot(), kind: 'replay' }]
    const picks = () => api.shots.value[0]!.tilePicks[1]
    api.setTilePick('sample', 1, 1, 7)
    api.setTilePick('sample', 1, 2, 7)
    expect(picks()).toEqual({ 2: 7 })
    api.setTilePick('sample', 1, 3, 9)
    api.setTilePick('sample', 1, 2, 9)
    expect(picks()).toEqual({ 2: 9 })
    api.setTilePick('sample', 1, 2, null)
    expect(picks()).toEqual({})
  })

  it("drops a side's picks of another phantimal's units, as the side fields one", () => {
    const api = hold()
    api.shots.value = [{ ...shot(), kind: 'replay' }]
    const [first, second] = [toPhantimalId(1), toPhantimalId(2)]
    const companionOf = (phantimal: number): number => phantimal + COMPANION_ID_OFFSET
    api.setTilePick('sample', 1, 1, first)
    api.setTilePick('sample', 1, 2, companionOf(first))
    api.setTilePick('sample', 1, 3, 7)
    api.setTilePick('sample', 2, 4, first)
    api.setTilePick('sample', 1, 5, companionOf(second))
    expect(api.shots.value[0]!.tilePicks).toEqual({
      1: { 3: 7, 5: companionOf(second) },
      2: { 4: first },
    })
  })

  it("starts a frame's picks over when it moves to another Supreme League board", () => {
    const api = holdTeamImport(
      () => '5v5',
      () => 'sl',
    )
    const reading: ReplayReading = {
      ...shot().reading!,
      size: { width: 1400, height: 1940 },
      placement: { scale: 1, x: 0, y: 0, score: 0.8 },
    }
    api.shots.value = [{ ...shot(), kind: 'replay', reading }]
    api.setTilePick('sample', 1, 1, 7)
    api.setMap('sample', 3)
    expect(api.shots.value[0]!.tilePicks).toEqual({ 1: { 1: 7 } })
    api.setMap('sample', 2)
    expect(api.shots.value[0]!.tilePicks).toEqual({})
  })

  it('moves a board off the Supreme League list to the map chosen for its frame', () => {
    const api = holdTeamImport(
      () => '3v3',
      () => 'gd',
    )
    const reading: ReplayReading = {
      ...shot().reading!,
      mapIndex: null,
      size: { width: 1400, height: 1940 },
      placement: { scale: 1, x: 0, y: 0, score: 0.8 },
    }
    api.shots.value = [shot(), { ...shot(), id: 'frame', kind: 'replay', reading }]
    api.setMap('sample', 1)
    api.setMap('frame', 1)
    expect(api.plan.value.boards[1]!.map).toBeNull()
    api.setFrameMap('frame', 3)
    api.setTilePick('frame', 1, 1, 5)
    const board = api.plan.value.boards[1]!
    expect(board.map).toBe(TEAM_VARIANTS.sl.maps[3])
    expect(board.sides[1]!.mains[0]).toMatchObject({ unitId: 5, hexId: 1 })
  })

  it('leaves out a frame the arena was not found in', () => {
    const api = hold()
    const reading: ReplayReading = {
      ...shot().reading!,
      mapIndex: null,
      size: { width: 1400, height: 1940 },
      placement: null,
    }
    api.shots.value = [shot(), { ...shot(), id: 'frame', kind: 'replay', reading }]
    expect(api.plan.value.issues.some((issue) => issue.kind === 'unmapped')).toBe(false)
  })
})

describe('clearing an import', () => {
  it('drops unsaved name edits back to the names last saved', () => {
    vi.stubEnv('SSR', false)
    stubLocalStorage()
    const api = hold()
    api.names.left = 'A'
    api.saveNames()
    api.names.left = 'typo'
    api.names.right = 'B'
    api.clearImport()
    expect(api.names.left).toBe('A')
    expect(api.names.right).toBe('')
  })

  it('stops every worker', async () => {
    stubImportBrowser()
    const api = hold()
    await api.addFiles([file('a.png')], 'result')
    expect(FakeWorker.started.length).toBeGreaterThan(1)
    api.clearImport()
    await vi.waitFor(() => expect(FakeWorker.started.every((w) => w.terminated)).toBe(true))
  })
})

describe('adding screenshots', () => {
  it("refuses a roster screenshot however it came, and reads a drop as its area's kind", async () => {
    stubImportBrowser()
    const api = hold()
    FakeWorker.sortAs = 'roster'
    expect(await api.addFiles([file('dropped.png')], 'result')).toMatchObject({
      added: 0,
      refused: { roster: 1 },
    })
    expect(await api.addFiles([file('pasted.png')], 'sort')).toMatchObject({
      added: 0,
      refused: { roster: 1 },
    })
    FakeWorker.sortAs = 'formation'
    expect(await api.addFiles([file('result.png')], 'result')).toMatchObject({
      added: 1,
      refused: {},
    })
    expect(api.shots.value.map((s) => s.kind)).toEqual(['result'])
  })

  it('puts a paste the sorter cannot place with the results, or with formations imported alone', async () => {
    stubImportBrowser()
    const api = hold()
    await api.addFiles([file('first.png')], 'sort')
    expect(api.shots.value.map((s) => s.kind)).toEqual(['result'])
    api.removeShot(api.shots.value[0]!.id)

    FakeWorker.sortAs = 'formation'
    await api.addFiles([file('formation.png')], 'sort')
    FakeWorker.sortAs = null
    await api.addFiles([file('unplaced.png')], 'sort')
    FakeWorker.sortAs = 'result'
    expect(await api.addFiles([file('result.png')], 'sort')).toMatchObject({
      added: 0,
      refused: { result: 1 },
    })
    expect(api.shots.value.map((s) => s.kind)).toEqual(['formation', 'formation'])
  })
})
