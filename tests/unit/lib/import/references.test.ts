import { describe, expect, it } from 'vitest'

import { DESCRIPTOR_LENGTH, encodeLearned, rankHeroes } from '@/lib/import/card/heroes'
import type { LearnedIcon } from '@/lib/import/card/types'
import { BOARD_BACKDROP } from '@/lib/import/core/image'
import { readLearnedIcons, serializeLearnedIcons } from '@/lib/import/learned'
import { buildBoardTable, buildImportHeroTable } from '@/lib/import/references'
import { createImage } from '../../fixtures/image'

const face = new Float32Array(DESCRIPTOR_LENGTH).fill(0.02)
const icon: LearnedIcon = { characterId: 7, descriptor: encodeLearned(face), learnedAt: 1 }
const curated = [icon]
const portraits = [7, 9].map((characterId) => ({ characterId, image: createImage(180, 248) }))

describe('curated hero references', () => {
  it('keeps curated matches when browser learning is cleared, without duplicating promoted examples', () => {
    const other = {
      ...icon,
      characterId: 9,
      descriptor: encodeLearned(new Float32Array(DESCRIPTOR_LENGTH).fill(-0.02)),
    }
    const local = [icon, other]
    const table = buildImportHeroTable(portraits, curated, local)
    const learnedIds = (result: typeof table) =>
      Array.from(result.ids).filter((_, i) => result.learnedRows[i] === 1)
    expect(learnedIds(table)).toEqual([7, 9])

    const cleared = buildImportHeroTable(portraits, curated, [])
    expect(learnedIds(cleared)).toEqual([7])
    expect(rankHeroes(cleared, [face])[0]).toMatchObject({ characterId: 7, learned: true })
    expect(local).toEqual([icon, other])
  })

  it('lets a local correction override the same curated face until local learning is cleared', () => {
    const table = buildImportHeroTable(portraits, curated, [{ ...icon, characterId: 9 }])
    expect(rankHeroes(table, [face])[0]).toMatchObject({ characterId: 9, learned: true })
    expect(rankHeroes(buildImportHeroTable(portraits, curated, []), [face])[0]).toMatchObject({
      characterId: 7,
      learned: true,
    })
  })

  it('excludes descriptors for heroes absent from the loaded hero list', () => {
    const table = buildImportHeroTable(portraits, curated, [{ ...icon, characterId: 999 }])
    expect(Array.from(table.ids)).not.toContain(999)
  })

  it('ships a reference file compatible with the descriptor contract', async () => {
    const { default: data } = await import('@/pack/screenshot-import/hero-icons.json')
    const icons = readLearnedIcons(data)
    expect(data).toEqual(JSON.parse(serializeLearnedIcons(icons)))
    expect(new Set(icons.map((icon) => icon.descriptor)).size).toBe(icons.length)
    const heroes = Object.values(
      import.meta.glob<{ id: number }>('@/data/character/*.json', {
        eager: true,
        import: 'default',
      }),
    )
    for (const icon of icons) expect(heroes.some((hero) => hero.id === icon.characterId)).toBe(true)
  })
})

describe('board references', () => {
  it("ranks a hero under its board picture, not its portrait or outfits, over the board's backdrop", () => {
    const picture = createImage(180, 248)
    for (let i = 0; i < picture.data.length; i += 4) picture.data.set([200, 0, 0, 255], i)
    const table = buildBoardTable(
      [...portraits, { characterId: 7, image: createImage(180, 248), costume: true }],
      [{ characterId: 7, image: picture }],
    )
    const colourOf = (characterId: number) => {
      const row = Array.from(table.ids).indexOf(characterId)
      return Array.from(table.portraits[table.sources[row]!]!.image.data.slice(0, 3))
    }
    expect(table.portraits).toHaveLength(2)
    expect(colourOf(7)).toEqual([200, 0, 0])
    expect(colourOf(9)).toEqual([...BOARD_BACKDROP])
    // Hero 7's curated face is a card's, which the board leaves out.
    expect(table.learnedRows.every((row) => row === 0)).toBe(true)
  })
})
