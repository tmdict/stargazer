import { describe, expect, it } from 'vitest'

import { HONOR_DUEL_IN_PACK } from '@/lib/hd/pack'
import { itemTextParts } from '@/utils/itemText'
import { loadSkillItems, skillItems } from '@/utils/skillItems'

describe('skillItems', () => {
  it('lists the newest season first and what the game keeps in every season last', () => {
    const seasons = skillItems('artifacts').map((item) => item.group as number)
    expect(seasons).toEqual([...seasons].sort((a, b) => b - a))
    expect(seasons.at(-1)).toBe(0)
  })

  it.runIf(HONOR_DUEL_IN_PACK)(
    "leaves out the Honor Duel artifacts the game has switched off, which the mode's text still holds",
    async () => {
      await loadSkillItems('hd-artifacts', 'en')
      const { getHonorDuelText } = await import('@/utils/duelCatalog')
      const listed = skillItems('hd-artifacts').map((item) => item.slug)
      const switchedOff = Object.keys(getHonorDuelText('en')!.artifacts).filter(
        (name) => !listed.includes(name),
      )
      expect(listed.length).toBeGreaterThan(0)
      expect(switchedOff.length).toBeGreaterThan(0)
    },
  )
})

describe('itemTextParts', () => {
  it('leaves out a level that repeats the one before it, and keeps the numbers of the others', () => {
    const [part] = itemTextParts({ name: 'Item', levels: ['+10%', '+10%', '+20%'] })
    expect(part!.levels).toEqual([
      { level: 1, description: '+10%' },
      { level: 3, description: '+20%' },
    ])
  })
})
