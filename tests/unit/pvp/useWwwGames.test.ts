// @vitest-environment jsdom
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it } from 'vitest'

import { useWwwGames } from '@/components/guide/www/useWwwGames'

/* Where the next hero lands after a game is removed from Who Would Win?. */

const setup = () => {
  setActivePinia(createPinia())
  return useWwwGames()
}

describe('useWwwGames', () => {
  it('keeps filling the same team when an earlier game is removed', () => {
    const www = setup()
    www.addGame()
    www.addGame()
    www.selectSlot({ game: 2, side: 'b', slot: 1 })
    www.toggleHero(7)
    www.removeGame(0)
    www.toggleHero(8)
    expect(www.games.value).toHaveLength(2)
    expect(www.heroIds({ game: 1, side: 'b' })).toEqual([7, 8])
  })

  it('fills the first open slot when the game being filled is removed', () => {
    const www = setup()
    www.addGame()
    www.toggleHero(7)
    www.selectSlot({ game: 1, side: 'b', slot: 3 })
    www.removeGame(1)
    www.toggleHero(8)
    expect(www.heroIds({ game: 0, side: 'a' })).toEqual([7, 8])
  })
})
