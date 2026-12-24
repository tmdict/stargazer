import { loadCharacters } from '@/lib/dataLoader'
import { SHOP_FACTS } from '@/lib/hd/shop/goods'
import { getCharacterSkill } from '@/lib/skills/skill'

// Four heroes the Honor Duel shop sells, with no registered skill, so an Honor
// Duel board takes them and placing one has no side effects. The shop's list is
// data that changes with the game, so they come from it.
const sold = new Set<string>(SHOP_FACTS.heroes)
export const DUEL_HEROES = loadCharacters()
  .filter((hero) => sold.has(hero.name) && !getCharacterSkill(hero.id))
  .map((hero) => hero.id)
  .slice(0, 4) as [number, number, number, number]
