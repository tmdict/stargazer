// @vitest-environment jsdom
import { createApp, h, nextTick, reactive } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'

import TeamImportModal from '@/components/modals/TeamImportModal.vue'
import type { ImportShot } from '@/composables/useTeamImport'
import { useUnitLabels } from '@/composables/useUnitLabels'
import type { TeamImportPlan } from '@/lib/teams/teamImport'
import { useGameDataStore } from '@/stores/gameData'
import { holdTeamImport, leaveTeamImport } from '../fixtures/teamImport'

const sample = (): ImportShot => ({
  id: 'sample',
  kind: 'result',
  name: 'sample.png',
  size: 1,
  thumb: 'blob:sample',
  status: 'ready',
  error: null,
  cards: {},
  artifactCards: {},
  unitOverrides: {},
  unitCards: [],
  tilePicks: {},
  overrides: {},
  artifactOverrides: {},
  resultOverrides: {},
  reading: {
    mapIndex: 0,
    mapCount: 3,
    winner: 1,
    mapResults: [1, 1, 2],
    warnings: [],
    artifacts: { 1: null, 2: null },
    sides: {
      1: [
        {
          box: { x: 0, y: 0, w: 1, h: 1 },
          card: { width: 1, height: 1, data: new Uint8ClampedArray(4) },
          descriptor: new Float32Array(1),
          candidates: [{ characterId: 5, score: 0.4, learned: false, costume: false }],
          recognised: true,
          sure: false,
          margin: 0.02,
          paragon: { level: 4, score: 0.4, runnerUp: 0.39, sure: false },
          refinement: { level: 0, family: 'white', full: true, sure: true },
        },
      ],
      2: [],
    },
  },
})

let teardown: (() => void) | undefined

afterEach(() => {
  teardown?.()
  teardown = undefined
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
  const saved = vi.fn<(plan: TeamImportPlan) => void>()
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp({
    render: () =>
      h(TeamImportModal, { show: true, activeMode: '3v3', variant: null, onImportMatch: saved }),
  })
  app.use(pinia)
  app.mount(host)
  teardown = () => {
    app.unmount()
    host.remove()
  }
  await nextTick()
  return { api, saved }
}

describe('match import review and save', () => {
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
    const confirm = document.querySelector<HTMLButtonElement>('.cell.paragon .confirm-choice')!
    expect(confirm.title).toBe('Paragon 4')
    expect(document.querySelector('.shot-status')?.textContent).toContain('1 to review')
    confirm.click()
    await nextTick()
    expect(api.shots.value[0]!.overrides['1:0']).toEqual({ characterId: 5, paragon: 4 })
    expect(document.querySelector('.cell.paragon .confirm-choice')).toBeNull()
    expect(document.querySelector('.cell.sure .edited')).not.toBeNull()
    expect(document.querySelector('.shot-status')?.textContent).toContain('Ready')
  })
})
