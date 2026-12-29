// @vitest-environment jsdom
import { h, nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'

import TeamImportReview from '@/components/teams/TeamImportReview.vue'
import { toPhantimalId } from '@/lib/characters/phantimal'
import type { FormationReading } from '@/lib/import/screens/formation/types'
import { DEFAULT_MAP_KEY, MAPS } from '@/lib/maps'
import { State } from '@/lib/types/state'
import { Team } from '@/lib/types/team'
import { mountInPage, unmountAll } from '../fixtures/mount'
import { holdTeamImport, leaveTeamImport, readyShot } from '../fixtures/teamImport'

vi.mock('@/stores/gameData', () => ({
  useGameDataStore: () => ({
    characters: [],
    getCharacterById: (id: number) => ({ name: `hero${id}` }),
    getCharacterNameById: (id: number) => `hero${id}`,
    getCharacterImageNameById: () => undefined,
    getCharacterImage: () => '',
    getPhantimalUnitSlug: () => 'wedge',
    getArtifactById: () => undefined,
  }),
}))

const ALLY_TILES = MAPS[DEFAULT_MAP_KEY]!.grid.filter(
  (entry) => entry.type === State.AVAILABLE_ALLY,
).flatMap((entry) => entry.hex)

afterEach(() => {
  unmountAll()
  leaveTeamImport()
})

const PHANTIMAL = toPhantimalId(1)

// A formation shot of the ally side showing hero 5 on the first ally tile
// (or no portrait at all), whose lineup also fields hero 6 and qualifies for
// one phantimal.
const mountFormation = async (withPortrait = true, state: 'sure' | 'review' = 'sure') => {
  const pinia = createPinia()
  setActivePinia(pinia)
  const portraitTile = ALLY_TILES[0]!
  const reading: FormationReading = {
    mapIndex: 0,
    mapCount: 5,
    winner: null,
    mapResults: [],
    sides: { [Team.ALLY]: [], [Team.ENEMY]: [] },
    artifacts: { [Team.ALLY]: null, [Team.ENEMY]: null },
    warnings: [],
    size: { width: 640, height: 760 },
    board: { scale: 20, x: 300, y: 400, support: 0.7 },
    side: Team.ALLY,
    tiles: ALLY_TILES,
    unclear: [],
    units: (withPortrait ? [portraitTile] : []).map(() => ({
      hexId: portraitTile,
      ring: { x: 0, y: 0, radius: 8 },
      score: 1,
      candidates: [{ characterId: 5, score: 0.9, learned: false, costume: false }],
      card: { width: 1, height: 1, data: new Uint8ClampedArray(4) },
    })),
  }
  const api = holdTeamImport(
    () => '5v5',
    () => null,
  )
  api.shots.value = [readyShot('shot', 'formation', reading)]
  mountInPage(
    {
      render: () =>
        h(TeamImportReview, {
          shot: api.shots.value[0]!,
          names: { prefix: '', left: '', right: '' },
          swapSides: false,
          sides: [],
          units: {
            assignments: withPortrait ? [{ unitId: 5, state }] : [],
            options: [5, 6, PHANTIMAL],
            anyHero: false,
            placed: {
              mapKey: DEFAULT_MAP_KEY,
              team: Team.ALLY,
              holds: () => true,
              side: {
                mains: [
                  withPortrait ? { unitId: 5, hexId: portraitTile } : { unitId: 5 },
                  { unitId: 6 },
                ],
                companions: [],
                phantimal: null,
                artifact: null,
              },
            },
          },
          onSetPick: api.setTilePick,
          onSetUnit: api.setUnit,
        }),
    },
    pinia,
  )
  await nextTick()
  return {
    portraitTile,
    picks: () => api.shots.value[0]!.tilePicks[Team.ALLY],
    overrides: () => api.shots.value[0]!.unitOverrides,
  }
}

const clickTile = async (hexId: number): Promise<void> => {
  document
    .querySelector(`polygon.pick-tile[aria-label="Tile ${hexId}"]`)!
    .dispatchEvent(new MouseEvent('click', { bubbles: true }))
  await nextTick()
}

describe('the units a formation shot misses', () => {
  it('places the next one on a free tile, then offers the rest in the picker', async () => {
    const { portraitTile, picks } = await mountFormation()
    const [, free, other, spare] = ALLY_TILES
    const pickable = [...document.querySelectorAll('polygon.pick-tile')].map((p) =>
      p.getAttribute('aria-label'),
    )
    expect(pickable).not.toContain(`Tile ${portraitTile}`)
    expect(document.querySelector('.cell.missing.next .cell-name')?.textContent).toContain('Hero6')

    await clickTile(free!)
    expect(picks()).toEqual({ [free!]: 6 })
    // The shot is short of a hero, so it may have lost the lineup's phantimal
    // with it, which comes next.
    await clickTile(other!)
    expect(picks()).toEqual({ [free!]: 6, [other!]: PHANTIMAL })

    // Nothing left to place: the picker offers the missing hero and the
    // phantimals, never the hero the screenshot shows.
    await clickTile(spare!)
    const offered = [...document.querySelectorAll('.picker .picker-item')].map((item) =>
      item.textContent?.trim(),
    )
    expect(offered).toContain(`Hero6${free}`)
    expect(offered.some((text) => text?.includes('Hero5'))).toBe(false)
    expect(document.querySelectorAll('.picker .picker-item.extra')).toHaveLength(1)

    const box = document.querySelector<HTMLInputElement>('.cell.missing .tile-box')!
    box.value = String(portraitTile)
    box.dispatchEvent(new Event('change'))
    await nextTick()
    expect(picks()).toEqual({ [free!]: 6, [other!]: PHANTIMAL })
    expect(document.querySelector('[role="alert"]')?.textContent).toContain(String(portraitTile))
  })

  // Guards a bug that happened: the menus over the screenshot opened under a mouse
  // that only passed the time there.
  it('opens no menu under a resting mouse', async () => {
    await mountFormation()
    vi.useFakeTimers()
    const triggers = document.querySelectorAll('.dropdown .trigger')
    expect(triggers.length).toBeGreaterThan(0)
    for (const trigger of triggers) {
      trigger.dispatchEvent(new MouseEvent('mouseenter'))
      vi.runAllTimers()
    }
    vi.useRealTimers()
    await nextTick()
    expect(document.querySelectorAll('.dropdown .trigger[aria-expanded="true"]')).toHaveLength(0)
  })

  it('offers every unit to place when the screenshot shows no portrait', async () => {
    const { picks } = await mountFormation(false)
    expect(document.querySelectorAll('.cell.missing')).toHaveLength(3)
    expect(document.querySelector('.cell.missing.next .cell-name')?.textContent).toContain('Hero5')

    await clickTile(ALLY_TILES[0]!)
    expect(picks()).toEqual({ [ALLY_TILES[0]!]: 5 })
    // With no portrait to measure, the mark takes the reader's own ring size.
    expect(Number(document.querySelector('.tile-mark circle')?.getAttribute('r'))).toBeGreaterThan(
      0,
    )
  })
})

describe('popups over the screenshot', () => {
  it("confirms a portrait's reading from the screenshot, and closes on a click elsewhere", async () => {
    const { overrides } = await mountFormation(true, 'review')
    const ring = document.querySelector('circle.shot-ring')!
    ring.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    const confirm = document.querySelector<HTMLButtonElement>('.picker .picker-item.confirm')!
    expect(confirm.textContent).toContain('Hero5')
    confirm.click()
    await nextTick()
    expect(overrides()).toEqual({ 0: 5 })
    expect(document.querySelector('.picker')).toBeNull()

    // A click outside the popup, anywhere in the window, closes it.
    ring.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(document.querySelector('.picker')).not.toBeNull()
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(document.querySelector('.picker')).toBeNull()
  })
})
