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
import { heroReading } from '../fixtures/heroReading'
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
      1: [{ ...heroReading(5, { score: 0.8, paragon: 4 }), box: { x: 0, y: 0, w: 10, h: 10 } }],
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
  const learnedIds = (storage: ReadonlyMap<string, string>): number[] =>
    readLearnedIcons(JSON.parse(storage.get('stargazer.import.learned') ?? 'null')).map(
      (i) => i.characterId,
    )

  it('teaches an unsure cell, replaces the lesson on a second pick, and takes it back', () => {
    vi.stubEnv('SSR', false)
    const { storage } = stubLocalStorage()
    const api = hold()
    const sample = shot()
    const cell = sample.reading!.sides[1][0]!
    cell.sure = false
    // Its level is in doubt, but its frame match is good.
    cell.paragon = { ...cell.paragon, runnerUp: 0.79, sure: false }
    cell.descriptor = new Float32Array(DESCRIPTOR_LENGTH).fill(0.02)
    api.shots.value = [sample]
    api.setHero('sample', 1, 0, 7)
    expect(learnedIds(storage)).toEqual([7])
    api.setHero('sample', 1, 0, 9)
    expect(learnedIds(storage)).toEqual([9])
    api.setHero('sample', 1, 0, 5)
    expect(learnedIds(storage)).toEqual([])
    expect(api.learnedCount.value).toBe(0)
  })

  it('replaces the lesson a sure card was read by, on every pick', () => {
    vi.stubEnv('SSR', false)
    const { storage } = stubLocalStorage()
    const api = hold()
    const sample = shot()
    const cell = sample.reading!.sides[1][0]!
    cell.candidates = [{ characterId: 7, score: 1, learned: true, costume: false }]
    cell.descriptor = new Float32Array(DESCRIPTOR_LENGTH).fill(0.02)
    api.shots.value = [sample]
    api.setHero('sample', 1, 0, 5)
    expect(learnedIds(storage)).toEqual([5])
    // The card's own reading, so the pick puts back what the first one changed.
    api.setHero('sample', 1, 0, 7)
    expect(learnedIds(storage)).toEqual([7])
  })

  it('never teaches a sure cell or one whose frame match was doubtful', () => {
    const api = hold()
    const sample = shot()
    const cell = sample.reading!.sides[1][0]!
    cell.descriptor = new Float32Array(DESCRIPTOR_LENGTH).fill(0.02)
    api.shots.value = [sample]
    api.setHero('sample', 1, 0, 7)
    cell.sure = false
    cell.paragon = { ...cell.paragon, score: 0.45, runnerUp: 0.2, sure: false }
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

  it("starts a frame's picks over on a swap, and brings them back once swapped back", async () => {
    const api = hold()
    api.shots.value = [{ ...shot(), kind: 'replay' }]
    const picks = () => api.shots.value[0]!.tilePicks
    const swap = async (on: boolean): Promise<void> => {
      api.swapSides.value = on
      await nextTick()
    }
    api.setTilePick('sample', 1, 1, 7)
    await swap(true)
    expect(picks()).toEqual({})
    api.setTilePick('sample', 2, 40, 7)
    await swap(false)
    expect(picks()).toEqual({ 1: { 1: 7 } })
    await swap(true)
    expect(picks()).toEqual({ 2: { 40: 7 } })
  })

  it("starts a frame's picks over when it moves to another board", async () => {
    const api = hold()
    const reading: ReplayReading = {
      ...shot().reading!,
      size: { width: 1400, height: 1940 },
      placement: { scale: 1, x: 0, y: 0, score: 0.8 },
    }
    api.shots.value = [{ ...shot(), kind: 'replay', reading }]
    api.setTilePick('sample', 1, 1, 7)
    api.setMap('sample', 3)
    expect(api.shots.value[0]!.tilePicks).toEqual({ 1: { 1: 7 } })
    api.swapSides.value = true
    await nextTick()
    api.setTilePick('sample', 1, 1, 9)
    api.setMap('sample', 2)
    expect(api.shots.value[0]!.tilePicks).toEqual({})
    api.swapSides.value = false
    await nextTick()
    expect(api.shots.value[0]!.tilePicks).toEqual({})
  })

  it("puts a board on the map chosen on any of its cards, and starts its frame's picks over", () => {
    const api = holdTeamImport(
      () => '1v1',
      () => 'default',
    )
    const reading: ReplayReading = {
      ...shot().reading!,
      size: { width: 1400, height: 1940 },
      placement: { scale: 1, x: 0, y: 0, score: 0.8 },
    }
    api.shots.value = [shot(), { ...shot(), id: 'frame', kind: 'replay', reading }]
    const [result, frame] = api.shots.value
    expect(api.boardMap(frame!)).toBe('arena1')
    api.setTilePick('frame', 1, 1, 5)
    api.setBoardMap('sample', 'preset-sr13')
    expect(api.plan.value.boards[0]!.map).toBe('preset-sr13')
    expect(api.boardMap(result!)).toBe('preset-sr13')
    expect(api.boardMap(frame!)).toBe('preset-sr13')
    expect(frame!.tilePicks).toEqual({})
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

describe('the saved record names', () => {
  // A stored default would keep naming this season once the next one starts.
  it('hold a prefix only when it is not the default one', () => {
    vi.stubEnv('SSR', false)
    const { storage } = stubLocalStorage()
    const api = hold()
    const saved = (): unknown => JSON.parse(storage.get('stargazer.import.names')!)
    api.names.left = 'A'
    api.saveNames()
    expect(saved()).toEqual({ left: 'A', right: '' })
    api.names.prefix = 'Cup'
    api.saveNames()
    expect(saved()).toEqual({ prefix: 'Cup', left: 'A', right: '' })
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

  it('forgets the maps chosen for the boards', () => {
    const api = hold()
    api.shots.value = [shot()]
    api.setBoardMap('sample', 'preset-sr13')
    api.clearImport()
    api.shots.value = [shot()]
    expect(api.boardMap(api.shots.value[0]!)).toBe(TEAM_VARIANTS.sl.maps[3])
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
  it('refuses a roster screenshot however it came', async () => {
    stubImportBrowser()
    const api = hold()
    FakeWorker.sortAs = 'roster'
    expect(await api.addFiles([file('dropped.png')], 'result')).toMatchObject({
      added: 0,
      refused: { roster: 1 },
    })
    expect(await api.addFiles([file('pasted.png')], 'paste')).toMatchObject({
      added: 0,
      refused: { roster: 1 },
    })
  })

  // A replay frame dropped on the formations was read as a formation shot,
  // found no board, and closed the results and the replay frames with it.
  it('puts a screenshot the sorter can tell in its own section, whichever drop it came by', async () => {
    stubImportBrowser()
    const api = hold()
    FakeWorker.sortAs = 'replay'
    await api.addFiles([file('frame.png')], 'formation')
    FakeWorker.sortAs = 'result'
    await api.addFiles([file('result.png')], 'replay')
    FakeWorker.sortAs = null
    await api.addFiles([file('untold.png')], 'result')
    expect(api.shots.value.map((s) => s.kind)).toEqual(['replay', 'result', 'result'])
  })

  // One drop of a match's formation shots and results turned every result away
  // when a formation shot came first in it.
  it('takes the results added together with formation shots, whichever comes first', async () => {
    stubImportBrowser()
    const api = hold()
    FakeWorker.sortAs = 'formation'
    await api.addFiles([file('formation.png'), file('result.png')], 'result', () => {
      FakeWorker.sortAs = 'result'
    })
    expect(api.shots.value.map((s) => s.kind)).toEqual(['formation', 'result'])
  })

  it('puts a paste the sorter cannot place with the results, or with formations imported alone', async () => {
    stubImportBrowser()
    const api = hold()
    await api.addFiles([file('first.png')], 'paste')
    expect(api.shots.value.map((s) => s.kind)).toEqual(['result'])
    api.removeShot(api.shots.value[0]!.id)

    FakeWorker.sortAs = 'formation'
    await api.addFiles([file('formation.png')], 'paste')
    FakeWorker.sortAs = null
    await api.addFiles([file('unplaced.png')], 'paste')
    FakeWorker.sortAs = 'result'
    expect(await api.addFiles([file('result.png')], 'paste')).toMatchObject({
      added: 0,
      refused: { result: 1 },
    })
    expect(api.shots.value.map((s) => s.kind)).toEqual(['formation', 'formation'])
  })
})
