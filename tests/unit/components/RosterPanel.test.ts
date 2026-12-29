// @vitest-environment jsdom
import { h, nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'

import RosterPanel from '@/components/RosterPanel.vue'
import { useToast } from '@/composables/useToast'
import { ATTR_PARAGON, ATTR_REFINEMENT, type AttrRecord } from '@/lib/characters/attributes'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { useRosters } from '@/stores/rosters'
import { characterDisplayName } from '@/utils/nameFormatting'
import { emptyPages, mountInPage, unmountAll } from '../fixtures/mount'

/* Select mode on the Rosters tab: which heroes a level chip reaches. Dragging
 * across heroes: which heroes a stroke changes. */

afterEach(() => {
  unmountAll()
  localStorage.clear()
})

const mountPanel = async (): Promise<ReturnType<typeof useRosters>> => {
  const pinia = createPinia()
  setActivePinia(pinia)
  const gameData = useGameDataStore()
  gameData.initializeContentData()
  const rosters = useRosters()
  // Every third hero is left out, so the grid mixes owned and unowned heroes.
  const ids = gameData.characters.filter((c) => !c.placeholder).map((c) => c.id)
  rosters.create()
  rosters.setHeroes(
    rosters.active!.id,
    Object.fromEntries(
      ids.flatMap((id, i) => (i % 3 === 2 ? [] : [[id, { [ATTR_PARAGON]: i % 5 }]])),
    ),
  )
  mountInPage({ render: () => h(RosterPanel, { scrollable: false }) }, pinia, emptyPages())
  await nextTick()
  return rosters
}

const button = (selector: string, label: string): HTMLButtonElement =>
  [...document.querySelectorAll<HTMLButtonElement>(selector)].find(
    (el) => el.textContent?.trim() === label,
  )!

const levelChoice = (name: string): HTMLButtonElement =>
  document.querySelector<HTMLButtonElement>(`.level-choice[aria-label="${name}"]`)!

const heroIds = (): number[] => {
  const gameData = useGameDataStore()
  const { t } = useI18nStore()
  // A hero without a portrait shows its name in the picture's place.
  const tiles = document.querySelectorAll('.character-grid :is(.portrait, .portrait-name)')
  return [...tiles].map((tile) => {
    const name = tile.getAttribute('alt') ?? tile.textContent
    return gameData.characters.find((c) => characterDisplayName(t, c) === name)!.id
  })
}

const tap = async (index: number, shiftKey = false): Promise<void> => {
  const portrait = document.querySelectorAll('.character-grid .character-display')[index]!
  portrait.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true }))
  portrait.dispatchEvent(new MouseEvent('mouseup', { button: 0, bubbles: true }))
  portrait.dispatchEvent(new MouseEvent('click', { button: 0, shiftKey, bubbles: true }))
  await nextTick()
}

// Presses the first hero, crosses the others with the button held and
// releases on the last.
const drag = async (indices: number[]): Promise<void> => {
  const tiles = document.querySelectorAll('.character-grid .character-wrapper')
  const portrait = (index: number): Element => tiles[index]!.querySelector('.character-display')!
  portrait(indices[0]!).dispatchEvent(
    new MouseEvent('mousedown', { button: 0, buttons: 1, bubbles: true }),
  )
  for (const index of indices.slice(1))
    tiles[index]!.dispatchEvent(new MouseEvent('mouseenter', { buttons: 1 }))
  portrait(indices.at(-1)!).dispatchEvent(new MouseEvent('mouseup', { button: 0, bubbles: true }))
  await nextTick()
}

const tickedCount = (): string | undefined =>
  document.querySelector('.tick-count')?.textContent?.trim()

describe('RosterPanel level picker', () => {
  // Guards a bug where a pick that changed both levels reached the roster as
  // two edits, each built from the hero's levels before the pick, so the
  // second undid the first and a hero at P4 R4 picked to P1 kept P4.
  it('gives a hero both levels a pick changes, in one edit', async () => {
    const rosters = await mountPanel()
    const ids = heroIds()
    const index = ids.findIndex((id) => rosters.active!.heroes[id])
    const pills = document.querySelectorAll<HTMLButtonElement>('.pill-slot .upill')
    pills[index]!.click()
    await nextTick()
    for (const name of ['Paragon 4', 'Refinement 4', 'Paragon 1']) {
      levelChoice(name).click()
      await nextTick()
    }
    expect(rosters.active!.heroes[ids[index]!]).toMatchObject({
      [ATTR_PARAGON]: 1,
      [ATTR_REFINEMENT]: 1,
    })
  })
})

describe('RosterPanel select mode', () => {
  it('sets a level on the ticked heroes only, with Shift ticking a range', async () => {
    const rosters = await mountPanel()
    const ids = heroIds()
    const before: Record<number, AttrRecord> = JSON.parse(JSON.stringify(rosters.active!.heroes))
    const owned = ids.flatMap((id, i) => (before[id] ? [i] : []))
    const unowned = ids.findIndex((id) => !before[id])

    button('.dock-chip', 'Select').click()
    await nextTick()
    await tap(owned[0]!)
    await tap(owned[2]!)
    await tap(owned[5]!, true)
    await tap(unowned)
    expect(tickedCount()).toBe('5 selected')

    button('.dock-chip', 'Set level').click()
    await nextTick()
    levelChoice('Paragon 3').click()
    await nextTick()
    const ticked = [owned[0]!, ...owned.slice(2, 6)].map((i) => ids[i]!)
    const withTicked = (levels: AttrRecord): Record<number, AttrRecord> => ({
      ...before,
      ...Object.fromEntries(ticked.map((id) => [id, { ...before[id], ...levels }])),
    })
    expect(rosters.active!.heroes).toEqual(withTicked({ [ATTR_PARAGON]: 3 }))
    expect(levelChoice('Paragon 3').classList.contains('lit')).toBe(true)

    levelChoice('Refinement 2').click()
    await nextTick()
    expect(rosters.active!.heroes).toEqual(withTicked({ [ATTR_PARAGON]: 3, [ATTR_REFINEMENT]: 2 }))
  })
})

describe('RosterPanel drag across heroes', () => {
  const split = (rosters: ReturnType<typeof useRosters>) => {
    const ids = heroIds()
    const before: Record<number, AttrRecord> = JSON.parse(JSON.stringify(rosters.active!.heroes))
    const owned = ids.flatMap((id, i) => (before[id] ? [i] : []))
    const unowned = ids.flatMap((id, i) => (before[id] ? [] : [i]))
    return { ids, before, owned, unowned }
  }

  it("gives every hero a stroke crosses the first hero's change", async () => {
    const rosters = await mountPanel()
    const { ids, before, owned, unowned } = split(rosters)

    await drag([unowned[0]!, owned[0]!, unowned[1]!])
    expect(rosters.active!.heroes).toEqual({
      ...before,
      [ids[unowned[0]!]!]: {},
      [ids[unowned[1]!]!]: {},
    })

    // Released back on the first hero, the stroke is not undone by a click.
    await drag([owned[1]!, owned[2]!, unowned[0]!, owned[1]!])
    const expected: Record<number, AttrRecord> = { ...before, [ids[unowned[1]!]!]: {} }
    delete expected[ids[owned[1]!]!]
    delete expected[ids[owned[2]!]!]
    expect(rosters.active!.heroes).toEqual(expected)
  })

  it('ticks only roster heroes while selecting, and a press on one hero stays a click', async () => {
    const rosters = await mountPanel()
    const { ids, before, owned, unowned } = split(rosters)
    button('.dock-chip', 'Select').click()
    await nextTick()

    await drag([owned[0]!, unowned[0]!, owned[1]!, owned[2]!])
    expect(tickedCount()).toBe('3 selected')
    await drag([owned[1]!, owned[2]!])
    expect(tickedCount()).toBe('1 selected')
    await drag([unowned[0]!, owned[3]!])
    expect(tickedCount()).toBe('1 selected')
    await tap(owned[3]!)
    expect(tickedCount()).toBe('2 selected')

    // A tick from the keyboard after a drag still counts, and only ticks.
    await drag([owned[4]!, owned[5]!])
    await new Promise((resolve) => setTimeout(resolve))
    const pills = document.querySelectorAll('.character-grid .pill-slot')
    pills[owned[6]!]!.querySelector('button')!.click()
    await nextTick()
    expect(tickedCount()).toBe('5 selected')
    expect(rosters.active!.heroes[ids[owned[6]!]!]).toEqual(before[ids[owned[6]!]!])

    // A release the page never saw ends the stroke once the pointer reaches a
    // hero with no button held, and the keyboard still ticks after it.
    const tiles = document.querySelectorAll('.character-grid .character-wrapper')
    tiles[owned[7]!]!.querySelector('.character-display')!.dispatchEvent(
      new MouseEvent('mousedown', { button: 0, buttons: 1, bubbles: true }),
    )
    tiles[owned[8]!]!.dispatchEvent(new MouseEvent('mouseenter', { buttons: 1 }))
    tiles[owned[9]!]!.dispatchEvent(new MouseEvent('mouseenter', { buttons: 0 }))
    await nextTick()
    expect(tickedCount()).toBe('7 selected')
    pills[owned[10]!]!.querySelector('button')!.click()
    await nextTick()
    expect(tickedCount()).toBe('8 selected')
  })

  it('continues a Shift-click from where a stroke ended, on a hero it crossed before too', async () => {
    const rosters = await mountPanel()
    const { owned } = split(rosters)
    button('.dock-chip', 'Select').click()
    await nextTick()

    await drag([owned[0]!, owned[1]!, owned[2]!, owned[1]!])
    expect(tickedCount()).toBe('3 selected')
    await tap(owned[0]!, true)
    expect(tickedCount()).toBe('1 selected')
  })

  it('reports a failing write once per stroke', async () => {
    const rosters = await mountPanel()
    const { unowned } = split(rosters)
    const { toasts } = useToast()
    toasts.splice(0)
    // Storage that refuses every write, as a full quota or blocked site data does.
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    await drag([unowned[0]!, unowned[1]!, unowned[2]!, unowned[3]!])
    write.mockRestore()
    expect(toasts.filter((toast) => toast.type === 'error')).toHaveLength(1)
  })
})
