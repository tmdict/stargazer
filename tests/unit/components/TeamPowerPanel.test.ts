// @vitest-environment jsdom
import { h, nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it } from 'vitest'

import TeamPowerPanel from '@/components/grid/TeamPowerPanel.vue'
import { ATTR_PARAGON, ATTR_REFINEMENT, ATTR_SKILL_MODE } from '@/lib/characters/attributes'
import { Team } from '@/lib/types/team'
import { useGrids } from '@/stores/grids'
import { mountInPage, unmountAll } from '../fixtures/mount'

const HERO = 57 // has a second skill mode
const OTHER = 5

afterEach(unmountAll)

describe('TeamPowerPanel level picker', () => {
  // A pick writes the hero's whole record, so it must carry the skill mode
  // along, and a lower paragon must take the refinement down in the same write.
  it('sets both levels from one pick and keeps the skill mode', async () => {
    setActivePinia(createPinia())
    const grids = useGrids()
    grids.setGridCount(1)
    const ctx = grids.active!
    expect(ctx.place(1, HERO, Team.ALLY)).toBe(true)
    ctx.setAttrs(Team.ALLY, HERO, { [ATTR_PARAGON]: 3, [ATTR_REFINEMENT]: 3, [ATTR_SKILL_MODE]: 1 })

    mountInPage({ render: () => h(TeamPowerPanel, { context: ctx, showUpgrades: true }) })
    document.querySelector<HTMLButtonElement>('.team-power .hero')!.click()
    await nextTick()
    document.querySelector<HTMLButtonElement>('.level-choice[aria-label="Paragon 1"]')!.click()
    await nextTick()

    expect(ctx.getAttrs(Team.ALLY, HERO)).toEqual({
      [ATTR_PARAGON]: 1,
      [ATTR_REFINEMENT]: 1,
      [ATTR_SKILL_MODE]: 1,
    })
  })

  // Found in review: the tap that moved the picker to a second hero reached the
  // picker's outside-tap listener too, which closed it.
  it('moves the picker to a second hero tapped while it is open', async () => {
    setActivePinia(createPinia())
    const grids = useGrids()
    grids.setGridCount(1)
    const ctx = grids.active!
    ctx.place(1, HERO, Team.ALLY)
    ctx.place(3, OTHER, Team.ALLY)

    mountInPage({ render: () => h(TeamPowerPanel, { context: ctx, showUpgrades: true }) })
    const heroes = document.querySelectorAll<HTMLButtonElement>('.team-power .hero')
    heroes[0]!.click()
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 150)) // the outside-tap listener arms
    heroes[1]!.click()
    await nextTick()
    document.querySelector<HTMLButtonElement>('.level-choice[aria-label="Paragon 2"]')!.click()
    await nextTick()

    const labels = [...document.querySelectorAll('.team-power .hero')].map((hero) =>
      hero.getAttribute('aria-label')?.includes('Paragon 2'),
    )
    expect(labels).toEqual([false, true])
  })
})
