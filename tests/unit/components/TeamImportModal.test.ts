// @vitest-environment jsdom
import { h, nextTick, reactive } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'

import TeamImportModal from '@/components/modals/TeamImportModal.vue'
import type { ImportShot } from '@/composables/useTeamImport'
import { useUnitLabels } from '@/composables/useUnitLabels'
import { useGameDataStore } from '@/stores/gameData'
import { heroReading } from '../fixtures/heroReading'
import { mountInPage, unmountAll } from '../fixtures/mount'
import { holdTeamImport, leaveTeamImport, readyShot } from '../fixtures/teamImport'

const sample = (): ImportShot =>
  readyShot('sample', 'result', {
    mapIndex: 0,
    mapCount: 3,
    winner: 1,
    mapResults: [1, 1, 2],
    warnings: [],
    artifacts: { 1: null, 2: null },
    sides: {
      1: [
        {
          ...heroReading(5, { sure: false, score: 0.4 }),
          margin: 0.02,
          paragon: { level: 4, score: 0.4, runnerUp: 0.39, sure: false },
        },
      ],
      2: [],
    },
  })

afterEach(() => {
  unmountAll()
  leaveTeamImport()
  localStorage.clear()
  vi.unstubAllGlobals()
})

const mountImport = async () => {
  vi.stubGlobal(
    'URL',
    class extends URL {
      static revokeObjectURL = vi.fn()
    },
  )
  // The references never arrive: the review shows the shot's reading alone.
  vi.stubGlobal(
    'Worker',
    class {
      postMessage(): void {}
      terminate(): void {}
    },
  )
  vi.stubGlobal('fetch', () => new Promise(() => {}))
  const pinia = createPinia()
  setActivePinia(pinia)
  useGameDataStore().initializeContentData()
  const api = holdTeamImport(
    () => '3v3',
    () => null,
  )
  api.shots.value = [reactive(sample())]
  Object.assign(api.names, { prefix: '', left: '', right: '' })
  mountInPage(
    {
      render: () => h(TeamImportModal, { show: true, activeMode: '3v3', variant: null }),
    },
    pinia,
  )
  await nextTick()
  return { api }
}

describe('match import review', () => {
  it('keeps paragon confirmation separate when confirming the hero', async () => {
    const { api } = await mountImport()
    expect(document.querySelector('.cell.review')).not.toBeNull()
    const hero = `Confirm ${useUnitLabels().heroName(5)}`
    document
      .querySelector<HTMLButtonElement>(`.cell.review .confirm-choice[aria-label="${hero}"]`)!
      .click()
    await nextTick()
    expect(api.shots.value[0]!.overrides['1:0']).toEqual({ characterId: 5 })
    expect(document.querySelector('.cell.review .confirm-choice')).toBeNull()
    expect(document.querySelector('.selection-popup')).toBeNull()
    // The hero's button keeps its place, done, beside the paragon's.
    expect(document.querySelector<HTMLButtonElement>('.cell.paragon .done')!.disabled).toBe(true)
    const confirm = document.querySelector<HTMLButtonElement>(
      '.cell.paragon .confirm-choice[aria-label="Confirm Paragon 4"]',
    )!
    expect(document.querySelector('.shot-status')?.textContent).toContain('1 to review')
    confirm.click()
    await nextTick()
    expect(api.shots.value[0]!.overrides['1:0']).toEqual({ characterId: 5, paragon: 4 })
    expect(document.querySelector('.cell.paragon .confirm-choice')).toBeNull()
    expect(document.querySelector('.cell.sure .edited')).not.toBeNull()
    expect(document.querySelector('.shot-status')?.textContent).toContain('Ready')
  })
})
