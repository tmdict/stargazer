import { describe, expect, it } from 'vitest'

import { solveMaxChance } from '@/lib/hd/shop/maxChance'
import { solveMinBadges } from '@/lib/hd/shop/minBadges'
import { firstMoves } from '@/lib/hd/shop/moves'
import { carriedOdds, solveNextRound, stopReason } from '@/lib/hd/shop/nextRound'
import { createSolverCache } from '@/lib/hd/shop/solverCache'
import type { Goal, LevelOdds, Pools, ShopCard } from '@/lib/hd/shop/types'
import {
  buy,
  card,
  cards,
  FACTS,
  hero,
  HEROES,
  levelOdds,
  lock,
  packShop,
  pools,
  read,
  REROLL,
} from '../../fixtures/hdShop'

interface Asked {
  odds: LevelOdds
  goal: Goal
  badges?: number
  cards?: ShopCard[]
  pools?: Pools
  /** The next level's odds, when the shop level rises next round. */
  next?: LevelOdds
}

/** Both answers for one goal, with the first moves the page would compare. */
function solve(asked: Asked) {
  const shop = { badges: asked.badges ?? 60, cards: asked.cards ?? cards() }
  const wanted = {
    heroes: new Set(asked.goal.heroes),
    equipment: new Set(asked.goal.equipment.map((piece) => piece.name)),
  }
  const moves = firstMoves({ ...shop, badges: Infinity }, wanted, FACTS)
  const pool = asked.pools ?? pools()
  const reading = read(asked.odds, shop.cards)
  const min = solveMinBadges(shop, asked.goal, reading, pool, FACTS, createSolverCache())
  const stop = solveNextRound(
    shop,
    asked.goal,
    reading,
    asked.next ? carriedOdds(asked.next, shop.cards, reading) : null,
    pool,
    FACTS,
    createSolverCache(),
  )
  const best = min.best(moves)
  const plan = stop.best(moves)
  return {
    min,
    stop,
    moves,
    best,
    plan,
    get reason() {
      const chance = solveMaxChance(shop, asked.goal, reading, pool, FACTS, createSolverCache())
      const wait = asked.next ? plan : null
      return best && stopReason(best, shop, FACTS, (move) => chance.chance(move, Infinity), wait)
    },
  }
}

const at = (level: number, goal: Goal, more: Partial<Asked> = {}): Asked => ({
  odds: levelOdds(level),
  goal,
  ...more,
})

// Worked check cases. Toto's calculator gives 55.67 for E2, since it rounds the chances of
// which source a locked card holds; unrounded it is 55.61.
describe('the check cases', () => {
  it('E2: with two copies needed, the card on show is locked through the reroll', () => {
    const { best, min } = solve(
      at(5, hero('L1', 2), { cards: cards(card('hero', { hero: 'L1' })) }),
    )
    expect(best!.move).toEqual(lock(0))
    expect(best!.cost.ceiling).toBeCloseTo(55.6142, 3)
    expect(min.cost(buy(0)).ceiling).toBeCloseTo(56.6688, 3)
  })

  it('E4: packs on show, one hero at a time and any of three', () => {
    const one = (name: string) => solve(at(1, hero(name), { badges: 54, cards: packShop })).best!
    expect(one('L1').move).toEqual(buy(1))
    expect(one('L1').cost.ceiling).toBeCloseTo(112.6779, 3)
    expect(one('M1').move).toEqual(REROLL)
    expect(one('M1').cost.ceiling).toBeCloseTo(118.9361, 3)
    expect(one('W1').move).toEqual(buy(2))
    expect(one('W1').cost.ceiling).toBeCloseTo(112.6779, 3)
    const any = { heroes: ['L1', 'M1', 'W1'], equipment: [], copies: 1 }
    const { best, min } = solve(at(1, any, { badges: 54, cards: packShop }))
    expect(best!.move).toEqual(buy(0))
    expect(best!.cost.ceiling).toBeCloseTo(74.5262, 3)
    expect(min.cost(buy(6))).toEqual(best!.cost)
  })

  it('E6: one Epic piece, which is 3 ÷ the chance a reroll shows it + its price', () => {
    const goal: Goal = { heroes: [], equipment: [{ name: 'blade', tier: 'epic' }], copies: 1 }
    const { best } = solve(at(4, goal))
    const miss = levelOdds(4).reduce((none, source) => {
      const epic = source.find((entry) => entry.good === 'epic-equipment')?.percent ?? 0
      return none * (1 - epic / 100 / 20)
    }, 1)
    expect(best!.move).toEqual(REROLL)
    expect(best!.cost.ceiling).toBeCloseTo(3 / (1 - miss) + 40, 6)
    expect(best!.cost.ceiling).toBeCloseTo(156.0991, 3)
  })

  it('E8: stops when the badges cannot finish this round, and costs the wait at level 3', () => {
    const { best, reason, plan } = solve(at(2, hero('L1', 2), { badges: 20, next: levelOdds(3) }))
    expect(best!.cost.ceiling).toBeCloseTo(102.6113, 3)
    expect(reason).toBe('impossible')
    expect(plan).toMatchObject({ locks: [], buy: null })
    expect(plan!.cost.ceiling).toBeCloseTo(76.2001, 3)
  })

  it('E9: a card locked into level 2 keeps its source from dealing there', () => {
    const asked = at(1, hero('L1'), { badges: 17, cards: packShop, next: levelOdds(2) })
    const { stop, plan, reason } = solve(asked)
    expect(reason).toBe('unaffordable')
    expect(plan).toMatchObject({ locks: [], buy: null })
    expect(stop.cost([], null).ceiling).toBeCloseTo(48.8409, 3)
    // A faction pack came from source 3 or 4, each of which always makes a hero card at level 2.
    expect(stop.cost([1], null).ceiling).toBeCloseTo(49.9325, 3)
    expect(stop.cost([3], null).ceiling).toBeCloseTo(49.2056, 3)
    expect(stop.cost([4], null).ceiling).toBeCloseTo(48.8409, 3)
  })
})

// One source always makes a hero card and the rest never help, so nothing is
// hidden and the cost is 3 ÷ the chance a reroll shows the hero + the price.
describe('a table where one source always makes a hero card', () => {
  const exp = [{ good: 'artifact-exp', percent: 100 }]
  const odds: LevelOdds = [[{ good: 'hero', percent: 100 }], ...Array(7).fill(exp)]
  const two = pools([], HEROES.slice(0, 2))
  const shown = (name: string, more: Partial<ShopCard> = {}) =>
    cards(card('hero', { hero: name, ...more }), ...Array(7).fill(card('artifact-exp')))

  it('has no answer for a goal no source can help', () => {
    const none: LevelOdds = Array(8).fill(exp)
    const { best, plan } = solve({ odds: none, goal: hero('L1'), pools: two })
    expect(best).toBeNull()
    expect(plan).toBeNull()
  })

  it('keeps a lock that costs nothing', () => {
    const shop = cards(card('artifact-exp', { locked: true }))
    const { best, min } = solve({ odds, goal: hero('L1'), pools: two, cards: shop })
    expect(min.cost(lock(0)).ceiling).toBeCloseTo(min.cost(REROLL).ceiling, 9)
    expect(best!.move).toEqual(lock(0))
  })

  it('compares the ways to stop on one footing', () => {
    const asked = { odds, goal: hero('L1', 2), pools: two, cards: shown('L1') }
    const { stop } = solve(asked)
    expect(stop.cost([], 0).ceiling).toBeCloseTo(15 + 21 - 3, 8)
    expect(stop.cost([0], null).ceiling).toBeCloseTo(36, 8)
    expect(stop.cost([], null).ceiling).toBeCloseTo(42 - 3, 8)
    const rich = solve({ ...asked, badges: 18 })
    expect(rich.reason).toBe('impossible')
    expect(rich.plan).toMatchObject({ locks: [], buy: 0 })
    expect(solve({ ...asked, badges: 10 }).plan).toMatchObject({ locks: [0], buy: null })
  })

  // Two sources always make a hero card, L1 half the time. Buying a card
  // frees its source for the next round's free redraw, which locking both
  // cards gives up, and the second card is worth more locked than let go.
  it('buys one card and locks another when the badges pay for one', () => {
    const pair: LevelOdds = [odds[0]!, odds[0]!, ...Array(6).fill(exp)]
    const shop = cards(
      card('hero', { hero: 'L1' }),
      card('hero', { hero: 'L1' }),
      ...Array(6).fill(card('artifact-exp')),
    )
    const { stop, plan } = solve({
      odds: pair,
      goal: hero('L1', 3),
      pools: two,
      cards: shop,
      badges: 15,
    })
    expect(stop.cost([0, 1], null).ceiling).toBeCloseTo(30 + 4 + 15, 8)
    expect(stop.cost([], 0).ceiling).toBeGreaterThan(48)
    expect(plan).toMatchObject({ locks: [1], buy: 0 })
    expect(plan!.cost.ceiling).toBeCloseTo(30 + (15 + 19) / 2, 8)
  })

  it('locks a piece it cannot pay for, unless the piece is sure to show again', () => {
    const gear: LevelOdds = [[{ good: 'elite-equipment', percent: 100 }], ...Array(7).fill(exp)]
    const goal: Goal = { heroes: [], equipment: [{ name: 'blade', tier: 'elite' }], copies: 1 }
    const shop = cards(card('elite-equipment', { equipment: 'blade' }))
    const of = (size: number) => ({ ...pools(), equipment: { elite: size } })
    expect(solve({ odds: gear, goal, pools: of(4) }).best!.cost.ceiling).toBeCloseTo(32, 8)
    const four = solve({ odds: gear, goal, pools: of(4), cards: shop, badges: 10 })
    expect(four.reason).toBe('unaffordable')
    expect(four.plan).toMatchObject({ locks: [0], buy: null })
    expect(four.plan!.cost.ceiling).toBeCloseTo(20, 8)
    expect(solve({ odds: gear, goal, pools: of(1), cards: shop, badges: 10 }).plan!.locks).toEqual(
      [],
    )
  })
})

describe('stopping', () => {
  it('waits for a higher level only when that beats carrying on by more than a reroll', () => {
    const ask = (level: number, shop = cards()) =>
      solve(at(level, hero('L1'), { cards: shop, next: levelOdds(level + 1) }))
    const one = ask(1, cards(card('random-pack'), card(), card('graveborn-pack')))
    expect(one.best!.cost.ceiling).toBeGreaterThan(100)
    expect(one.reason).toBe('next-level')
    expect(one.plan).toMatchObject({ locks: [], buy: null })
    expect(one.plan!.cost.ceiling).toBeCloseTo(48.8409, 3)
    expect(ask(2).reason).toBe('next-level')
    expect(ask(3).reason).toBe('next-level')
    // Level 5 costs 38.67 from a free shop: with a reroll added that is not below 39.62.
    const four = ask(4)
    expect(four.best!.cost.ceiling).toBeCloseTo(39.6229, 3)
    expect(four.plan!.cost.ceiling).toBeCloseTo(38.6688, 3)
    expect(four.reason).toBeNull()
    const shown = ask(3, cards(card(), card(), card('hero', { hero: 'L1' })))
    expect(shown.best!.move).toEqual(buy(2))
    expect(shown.reason).toBeNull()
  })
})

describe('a level rise', () => {
  it('carries a piece into a level that never makes it, to buy it there', () => {
    const exp = [{ good: 'artifact-exp', percent: 100 }]
    const rare: LevelOdds = [[{ good: 'rare-equipment', percent: 100 }], ...Array(7).fill(exp)]
    const goal: Goal = { heroes: [], equipment: [{ name: 'blade', tier: 'rare' }], copies: 1 }
    const { stop, plan } = solve({
      odds: rare,
      next: Array(8).fill(exp),
      goal,
      badges: 5,
      cards: cards(card('rare-equipment', { equipment: 'blade' })),
      pools: { ...pools(), equipment: { rare: 4 } },
    })
    expect(stop.cost([], null).ceiling).toBe(Infinity)
    expect(stop.cost([0], null).ceiling).toBe(10)
    expect(plan).toMatchObject({ locks: [0], buy: null })
  })
})

describe('rules that always hold', () => {
  const busy = cards(
    card('hero', { hero: 'L1' }),
    card('hero', { hero: 'M3', locked: true }),
    card('hero-pair', { hero: 'L1' }),
    card('legendary-hero'),
    card('elite-equipment', { equipment: 'blade', locked: true }),
    card('hero-pair', { hero: 'W2' }),
  )

  it('every first move and every way to stop has its floor at or under its ceiling', () => {
    for (const copies of [1, 2, 3, 4]) {
      const { min, stop, moves } = solve(at(5, hero('L1', copies), { cards: busy }))
      for (const move of moves) {
        const cost = min.cost(move)
        expect(cost.floor).toBeLessThanOrEqual(cost.ceiling + 1e-9)
        expect(cost.ceiling - cost.floor).toBeLessThan(0.1)
      }
      for (const plan of stop.plans(moves)) {
        expect(plan.cost.floor).toBeLessThanOrEqual(plan.cost.ceiling + 1e-9)
      }
    }
  })

  it('a reroll costs what stopping with the same locks costs, and 3 more', () => {
    const { min, stop, moves } = solve(
      at(4, hero('L1', 3), { cards: busy.slice(0, 3).concat(cards().slice(3)) }),
    )
    for (const move of moves) {
      if (move.kind !== 'reroll') continue
      expect(min.cost(move).ceiling).toBeCloseTo(stop.cost(move.locks, null).ceiling + 3, 9)
    }
  })

  it('answers from a cache kept through a visit as a fresh solve does', () => {
    const kept = createSolverCache()
    const shop = { badges: 60, cards: busy }
    for (const copies of [1, 3, 2, 4]) {
      const goal = hero('L1', copies)
      const reading = read(levelOdds(5), busy)
      const visit = solveMinBadges(shop, goal, reading, pools(), FACTS, kept)
      const fresh = solveMinBadges(shop, goal, reading, pools(), FACTS, createSolverCache())
      for (const move of [REROLL, lock(0), buy(2), buy(3)]) {
        expect(visit.cost(move)).toEqual(fresh.cost(move))
      }
    }
  })
})
