// @vitest-environment jsdom
import { h, nextTick, reactive } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'

import TeamSaveActions from '@/components/teams/TeamSaveActions.vue'
import type { TeamModeKey, VariantMatch } from '@/lib/teams/modes'
import { mountInPage, unmountAll } from '../fixtures/mount'

/* New's two-step confirm must belong to the boards it was armed for: a mode
 * switch, a type switch, or a Load inside the window replaces them, and the
 * next click must only arm again. */

interface ActionsState {
  hasSource: boolean
  suggestedName: string
  activeMode: TeamModeKey
  variant: VariantMatch
  sourceId: string | null
}

afterEach(() => {
  unmountAll()
})

const mountActions = async () => {
  const pinia = createPinia()
  setActivePinia(pinia)
  const state = reactive<ActionsState>({
    hasSource: false,
    suggestedName: 'Team 1',
    activeMode: '5v5',
    variant: 'sl',
    sourceId: null,
  })
  const newTeam = vi.fn()
  mountInPage(
    {
      render: () => h(TeamSaveActions, { ...state, onNewTeam: newTeam }),
    },
    pinia,
  )
  await nextTick()
  return { state, newTeam }
}

const newButton = (): HTMLButtonElement =>
  document.querySelector<HTMLButtonElement>('.control-btn.danger')!

describe('TeamSaveActions New confirm', () => {
  it.each([
    ['a mode switch', (state: ActionsState) => void (state.activeMode = '3v3')],
    ['a type switch', (state: ActionsState) => void (state.variant = 'default')],
    ['a Load', (state: ActionsState) => void (state.sourceId = 'team-1')],
  ])('disarms when %s replaces the boards', async (_label, replace) => {
    const { state, newTeam } = await mountActions()
    newButton().click()
    await nextTick()
    expect(newButton().classList.contains('confirm-armed')).toBe(true)

    replace(state)
    await nextTick()
    expect(newButton().classList.contains('confirm-armed')).toBe(false)

    newButton().click()
    await nextTick()
    expect(newTeam).not.toHaveBeenCalled()
    expect(newButton().classList.contains('confirm-armed')).toBe(true)
  })
})
