import { describe, expect, it } from 'vitest'

import { toPhantimalId } from '@/lib/characters/phantimal'
import { COMPANION_ID_OFFSET } from '@/lib/characters/unitIds'
import { presetLayout } from '@/lib/maps'
import { PlacementBoard } from '@/lib/placement/board'
import { effectPoints, placeTeam } from '@/lib/placement/engine'
import { PLACEMENT_LOOKUPS } from '@/lib/placement/lookups'
import { PlacementScorer } from '@/lib/placement/score'
import type { PlacementData, PlacementTeam } from '@/lib/placement/types'
import { State } from '@/lib/types/state'

const ALNA = 100
const SYLPHIRA = 116
const ORION = 120
const PERSEUS = 92
const DIONEL = 13
const SENEA = 128
const AURORA = 103
const RAVION = 90
const TAICHI = 123
const ALICETH = 91
const TWINS = 68
const ROLAN = 121
const LILY_MAY = 54
const MEHIRA = 94
const PHRAESTO = 50
const LUDOVIC = 53
const REINIER = 31
const SAIDA = 87
const GUNNAR = 106
const CONTESS = 109
const FRIEREN = 111
const HIMMEL = 112
const ISABELLA = 93
const ANEVA = 133
const KORIN = 21
const ZORYA = 107
const TEPHESIA = 135
const CANDLEFLAME = 7
const WEDGE_OF_MATTER = toPhantimalId(5)
const WEDGE_OF_POWER = WEDGE_OF_MATTER + COMPANION_ID_OFFSET
const ILLUSION = PHRAESTO + COMPANION_ID_OFFSET

// arena2's ally tiles by diagonal row, back to front: 1 2 | 3 4 5 | 6 7 | 8 10 | 13.
const MAP = presetLayout('arena2')!
// Some of its ally tiles mirror a wall or open ground in place of an enemy tile.
const WALLED_MAP = presetLayout('preset-sr13')!

const DATA: PlacementData = {
  lists: {
    alna: [SYLPHIRA],
    damage: [ORION, SYLPHIRA, DIONEL],
    ravion: [ORION, SYLPHIRA, DIONEL],
    'temp-buff': [ORION, PERSEUS, DIONEL],
    taichi: [{ list: 'temp-buff' }, { list: 'damage' }],
    'wedge-of-matter': [ALNA],
    melee: [ALNA],
    save: [ORION],
  },
  leans: { front: [], back: [] },
  weights: { aim: 10, mark: 8, threat: 6, buff: 3, lean: 0.2, margin: 1 },
  pickRates: {},
}

function scoredAt(at: Record<number, number>, data = DATA, map = MAP): PlacementScorer {
  const team = {
    heroes: Object.keys(at)
      .map(Number)
      .filter((unit) => unit < COMPANION_ID_OFFSET),
  }
  const board = new PlacementBoard(team, map, PLACEMENT_LOOKUPS)
  const scorer = new PlacementScorer(board, team, data)
  board.place(board.units.map((unit) => at[unit]!))
  return scorer
}
const metOf = (scorer: PlacementScorer, owner: number) =>
  scorer.goals().find((goal) => goal.owner === owner)!.met

describe('placement scoring', () => {
  // Alna gives her Winter Warrior to the nearest ally on her row, tiles 3 and 5 for tile 4.
  it('meets a target goal when the effect lands on the first listed hero of the team', () => {
    const on = { [ALNA]: 4, [SYLPHIRA]: 5, [ORION]: 1, [PERSEUS]: 2, [DIONEL]: 6 }
    expect(metOf(scoredAt(on), ALNA)).toBe(1)
    const off = { [ALNA]: 4, [ORION]: 5, [SYLPHIRA]: 7, [PERSEUS]: 2, [DIONEL]: 6 }
    expect(metOf(scoredAt(off), ALNA)).toBe(0)
  })

  it('falls back on the damage list when the team has none of the rule list', () => {
    const data = { ...DATA, lists: { ...DATA.lists, alna: [SENEA] } }
    const at = { [ALNA]: 4, [ORION]: 5, [SYLPHIRA]: 7, [PERSEUS]: 2, [DIONEL]: 6 }
    expect(metOf(scoredAt(at, data), ALNA)).toBe(1)
  })

  it("scores a strike goal by its tile's share of the recorded formations against the best tile's", () => {
    const shares = new Map([
      [1, 0.2],
      [2, 0.5],
    ])
    const data = { ...DATA, strikes: () => shares }
    expect(metOf(scoredAt({ [ANEVA]: 2 }, data), ANEVA)).toBe(1)
    expect(metOf(scoredAt({ [ANEVA]: 1 }, data), ANEVA)).toBeCloseTo(0.4)
    expect(metOf(scoredAt({ [ANEVA]: 13 }, data), ANEVA)).toBe(0)
  })

  // With no recorded formation the rearmost tile is the best and the
  // frontmost the worst. Tile 7 is the seventh of arena2's ten ally tiles, and
  // its mirror tile is enemy tile 40.
  it('falls back on the far end of the side and on a tile facing an enemy buff tile', () => {
    expect(metOf(scoredAt({ [ANEVA]: 1 }), ANEVA)).toBe(1)
    expect(metOf(scoredAt({ [ANEVA]: 7 }), ANEVA)).toBeCloseTo(2 / 3)
    expect(metOf(scoredAt({ [ANEVA]: 13 }), ANEVA)).toBe(0)
    const buffed = { ...MAP, buffTiles: [6, 40] }
    expect(metOf(scoredAt({ [ANEVA]: 7 }, DATA, buffed), ANEVA)).toBe(1)
  })

  // Guards the bug where Aneva stood on tile 6 of this map, which mirrors a
  // wall, ahead of tile 8, which mirrors enemy tile 36, only because tile 6 is
  // further back: they are the fifth and sixth of its ten ally tiles.
  it('falls back on a tile whose mirror tile is an enemy tile before one further back whose is not', () => {
    expect(metOf(scoredAt({ [ANEVA]: 8 }, DATA, WALLED_MAP), ANEVA)).toBeCloseTo(13 / 18)
    expect(metOf(scoredAt({ [ANEVA]: 6 }, DATA, WALLED_MAP), ANEVA)).toBeCloseTo(25 / 99)
    // Guards the tie between the frontmost tile that mirrors an enemy tile and
    // the rearmost that mirrors none: with enemy tile 44 moved to tile 31,
    // tile 17 at the front mirrors an enemy tile and tile 1 at the back none.
    const moved = {
      ...WALLED_MAP,
      key: 'edited:moved',
      config: {
        ...WALLED_MAP.config,
        grid: WALLED_MAP.config.grid.map((group) =>
          group.type === State.AVAILABLE_ENEMY
            ? { ...group, hex: group.hex.map((hexId) => (hexId === 44 ? 31 : hexId)) }
            : group,
        ),
      },
    }
    expect(metOf(scoredAt({ [ANEVA]: 17 }, DATA, moved), ANEVA)).toBeGreaterThan(
      metOf(scoredAt({ [ANEVA]: 1 }, DATA, moved), ANEVA)!,
    )
  })

  // Ravion's Objectives go to the two rearmost allies, the lowest tile numbers.
  it('scores half for each of the first two listed heroes an effect on two lands on', () => {
    const both = { [RAVION]: 13, [ORION]: 1, [SYLPHIRA]: 2, [DIONEL]: 6, [ALNA]: 7 }
    expect(metOf(scoredAt(both), RAVION)).toBe(1)
    const one = { [RAVION]: 13, [ORION]: 1, [DIONEL]: 2, [SYLPHIRA]: 6, [ALNA]: 7 }
    expect(metOf(scoredAt(one), RAVION)).toBe(0.5)
  })

  // From tile 6, the rows behind Taichi & Agumon hold tiles 1 to 5. His list
  // brings in the temporary-buff list, which names three of the team.
  it('scores a share of the listed heroes on the tiles an effect marks', () => {
    const at = { [TAICHI]: 6, [ORION]: 1, [PERSEUS]: 3, [DIONEL]: 8, [ALNA]: 10 }
    expect(metOf(scoredAt(at), TAICHI)).toBeCloseTo(2 / 3)
    // Below the line every melee hero counts, at 0.9 while Orion above it is
    // on the team, and Dionel, a marksman, not at all.
    const lined = [ORION, { line: true as const }, { every: { range: 'melee' as const } }]
    const data = { ...DATA, lists: { ...DATA.lists, taichi: lined } }
    expect(metOf(scoredAt(at, data), TAICHI)).toBeCloseTo((1 + 0.9) / 3)
  })

  // Ravion's Objectives go to the two rearmost allies, tiles 1 and 2.
  it('fills the places the heroes above a list line leave open with any hero below it', () => {
    const ravionMet = (ravion: PlacementData['lists'][string], more = {}) => {
      const data = { ...DATA, lists: { ...DATA.lists, ravion, ...more } }
      const at = { [RAVION]: 13, [ORION]: 1, [DIONEL]: 2, [SYLPHIRA]: 6, [ALNA]: 7 }
      return metOf(scoredAt(at, data), RAVION)
    }
    expect(ravionMet([ORION, { line: true }, SYLPHIRA, DIONEL])).toBe(1)
    // A list brought in keeps its line, so the hero below it stays there
    // though the list bringing it in goes on ranking heroes after it.
    const inner = { inner: [ORION, { line: true as const }, DIONEL] }
    expect(ravionMet([{ list: 'inner' }, SYLPHIRA], inner)).toBe(0.5)
  })

  // An enemy Aliceth's arrow lands on our unit farthest from her, where the
  // hero most worth saving should not stand: Orion at the back is that unit
  // from some enemy tiles, at the front from none. Her rule scales by her pick
  // rate and leaves the team's own score as it is.
  it('reads an enemy rule from each enemy tile, scaled by how often it is picked', () => {
    const data = { ...DATA, pickRates: { [MAP.key]: { [ALICETH]: 0.5 } } }
    const back = { [ORION]: 1, [SYLPHIRA]: 5, [ALNA]: 6, [PERSEUS]: 8, [DIONEL]: 13 }
    const scorer = scoredAt(back, data)
    const met = metOf(scorer, ALICETH)!
    expect(met).toBeLessThan(1)
    expect(scorer.threats()).toBeCloseTo(6 * 0.5 * met)
    expect(scorer.score()).toEqual(scoredAt(back).score())
    const front = { [ORION]: 13, [SYLPHIRA]: 5, [ALNA]: 6, [PERSEUS]: 8, [DIONEL]: 1 }
    expect(metOf(scoredAt(front, data), ALICETH)).toBe(1)
    // With nobody above the list's line on the team, nobody is worth guarding.
    const unranked = { ...data, lists: { ...data.lists, save: [{ line: true as const }, ORION] } }
    expect(metOf(scoredAt(back, unranked), ALICETH)).toBeNull()
  })

  // An enemy Reinier takes the unit on the tile mirroring one of his
  // teammates' tiles next to him. On arena2 the mirror of tile 1 is next to
  // three of the ten enemy tiles, and the mirror of tile 13 is no enemy tile.
  it("reads an enemy tile rule from the tiles mirroring the holder's own side around it", () => {
    const data = { ...DATA, pickRates: { [MAP.key]: { [REINIER]: 1 } } }
    const safeAt = (tile: number) =>
      metOf(scoredAt({ [ORION]: tile, [SYLPHIRA]: tile === 1 ? 13 : 1, [ALNA]: 6 }, data), REINIER)
    expect(safeAt(1)).toBeCloseTo(0.7)
    expect(safeAt(13)).toBe(1)
  })

  // Guards the bug where Reinier stood on tile 8 of this map for a damage
  // dealer next to him he could never swap. Tiles 3, 6 and 11 round tile 8
  // mirror walls or open ground; round tile 6, tiles 1, 4 and 8 mirror enemy
  // tiles and tile 3 a wall.
  it("counts for Reinier's swap only the teammates on tiles an enemy tile mirrors", () => {
    expect(metOf(scoredAt({ [REINIER]: 8, [ORION]: 6 }, DATA, WALLED_MAP), REINIER)).toBe(0)
    expect(
      metOf(scoredAt({ [REINIER]: 6, [ORION]: 8, [ALNA]: 3 }, DATA, WALLED_MAP), REINIER),
    ).toBe(1)
    expect(
      metOf(scoredAt({ [REINIER]: 6, [ORION]: 8, [ALNA]: 4 }, DATA, WALLED_MAP), REINIER),
    ).toBe(0.5)
  })

  // Elijah on tile 1 and Lailah on 10 have tiles 4 and 7 between them. The
  // Wedge of Matter is of Rolan and Sylphira's faction, and Phraesto's shadow
  // of Mehira's, yet each stands where a hero would gain more from the bond.
  it('meets the twins goal with two heroes of one faction between them, and a tenth of it with a phantimal or a companion', () => {
    const twinsMet = (team: PlacementTeam, between: [number, number]) => {
      const board = new PlacementBoard(team, MAP, PLACEMENT_LOOKUPS)
      const scorer = new PlacementScorer(board, team, DATA)
      const fixed = new Map([
        [TWINS, 1],
        [TWINS + COMPANION_ID_OFFSET, 10],
        [between[0], 4],
        [between[1], 7],
      ])
      const free = board.tiles.filter((tile) => ![...fixed.values()].includes(tile))
      board.place(board.units.map((unit) => fixed.get(unit) ?? free.shift()!))
      return metOf(scorer, TWINS)
    }
    const team = { heroes: [LILY_MAY, TWINS, MEHIRA, SYLPHIRA, ROLAN], phantimal: WEDGE_OF_MATTER }
    expect(twinsMet(team, [SYLPHIRA, ROLAN])).toBe(1)
    expect(twinsMet(team, [ROLAN, WEDGE_OF_MATTER])).toBe(0.1)
    const shadowed = { heroes: [LILY_MAY, TWINS, MEHIRA, PHRAESTO, ROLAN] }
    expect(twinsMet(shadowed, [MEHIRA, PHRAESTO + COMPANION_ID_OFFSET])).toBe(0.1)
  })

  // The Wedge of Matter on tile 1 marks the hero on tile 6, and the Wedge of
  // Power the hero behind it: none from tile 2, the one on tile 2 from tile 4.
  // Each mark has a rule of its own, the Wedge of Matter's first.
  const wedgesMet = (
    at: Record<number, number>,
    power: number,
    { leans = DATA.leans, lists = {}, settled = false } = {},
  ) => {
    const data = { ...DATA, lists: { ...DATA.lists, haste: [SYLPHIRA], ...lists }, leans }
    const team = { heroes: [ALNA, SYLPHIRA, ORION, PERSEUS, DIONEL], phantimal: WEDGE_OF_MATTER }
    const board = new PlacementBoard(team, MAP, PLACEMENT_LOOKUPS)
    const scorer = new PlacementScorer(board, team, data)
    board.place(board.units.map((unit) => at[unit] ?? (unit === WEDGE_OF_MATTER ? 1 : power)))
    return scorer
      .ownGoals(settled)
      .filter((goal) => goal.owner === WEDGE_OF_MATTER)
      .map((goal) => goal.met)
  }
  const wedgeHeroes = { [ALNA]: 6, [ORION]: 3, [PERSEUS]: 5, [DIONEL]: 7 }

  it('scores each Wedge by the hero its own Spirit Mark lands on', () => {
    expect(wedgesMet({ ...wedgeHeroes, [SYLPHIRA]: 2 }, 4)).toEqual([1, 1])
    expect(wedgesMet({ ...wedgeHeroes, [SYLPHIRA]: 4 }, 2)).toEqual([1, 0])
    // The marks the other way round: the tank behind the Wedge of Power.
    expect(wedgesMet({ ...wedgeHeroes, [ALNA]: 2, [SYLPHIRA]: 6 }, 4)).toEqual([0, 0])
  })

  // Tile 6 is in the front half of arena2's ally tiles.
  it('counts a Spirit Mark only on a hero standing on the side it leans to', () => {
    const at = { ...wedgeHeroes, [SYLPHIRA]: 2 }
    expect(wedgesMet(at, 4, { leans: { front: [ALNA], back: [] } })).toEqual([1, 1])
    expect(wedgesMet(at, 4, { leans: { front: [], back: [ALNA] } })).toEqual([0, 1])
  })

  it('counts a Spirit Mark as it lands once the heroes are settled, half on a hero its list does not rank first', () => {
    const offSide = { leans: { front: [], back: [ALNA] }, settled: true }
    expect(wedgesMet({ ...wedgeHeroes, [SYLPHIRA]: 2 }, 4, offSide)).toEqual([1, 1])
    // The marks the other way round, each on the hero the other wants.
    const crossed = { ...wedgeHeroes, [ALNA]: 2, [SYLPHIRA]: 6 }
    expect(wedgesMet(crossed, 4, { settled: true })).toEqual([0.5, 0.5])
    // A team with no hero on the haste list, nor on the damage list it falls back on.
    const unlisted = { ...wedgeHeroes, [SYLPHIRA]: 2 }
    const lists = { haste: [], damage: [] }
    expect(wedgesMet(unlisted, 4, { lists })).toEqual([1, null])
    expect(wedgesMet(unlisted, 4, { lists, settled: true })).toEqual([1, 0.5])
  })

  // Of arena1's thirteen ally tiles, tile 6 is in the back half, tile 7 the
  // middle and tile 8 in the front half. Senea's skill draws nothing, so a
  // rule needing one would be left out and have no goal here.
  it('meets a back goal with its holder in the back half or the middle', () => {
    const arena1 = presetLayout('arena1')!
    const backMet = (tile: number) =>
      metOf(scoredAt({ [SENEA]: tile, [ORION]: 1, [PERSEUS]: 16 }, DATA, arena1), SENEA)
    expect(backMet(6)).toBe(1)
    expect(backMet(7)).toBe(1)
    expect(backMet(8)).toBe(0)
  })

  it('meets a front goal with its holder in the front half or the middle', () => {
    const arena1 = presetLayout('arena1')!
    const frontMet = (tile: number) =>
      metOf(scoredAt({ [AURORA]: tile, [ORION]: 1, [PERSEUS]: 16 }, DATA, arena1), AURORA)
    expect(frontMet(6)).toBe(0)
    expect(frontMet(7)).toBe(1)
    expect(frontMet(8)).toBe(1)
  })

  // Tile 7 touches tiles 2, 4, 5, 10 and 13, and tile 8 only tiles 3 and 6, so
  // the most allies next to Ludovic is the rest of the team, up to five.
  it('scores the allies next to a unit out of the most that can stand next to it', () => {
    const around = { [LUDOVIC]: 7, [ALNA]: 13, [SYLPHIRA]: 4, [ORION]: 2, [PERSEUS]: 5 }
    expect(metOf(scoredAt(around), LUDOVIC)).toBe(1)
    const corner = { [LUDOVIC]: 8, [ALNA]: 3, [SYLPHIRA]: 6, [ORION]: 1, [PERSEUS]: 2 }
    expect(metOf(scoredAt(corner), LUDOVIC)).toBe(0.5)
    expect(metOf(scoredAt({ [LUDOVIC]: 8, [ALNA]: 3, [SYLPHIRA]: 6 }), LUDOVIC)).toBe(1)
  })

  // Tile 4 is next to tile 6, tile 7 two tiles from it and tile 10 three.
  it('reaches the tiles within a tile rule’s distance, its own left out', () => {
    const reached = (orion: number) =>
      metOf(scoredAt({ [PERSEUS]: 6, [ORION]: orion, [ALNA]: 1 }), PERSEUS)
    expect(reached(4)).toBe(1)
    expect(reached(7)).toBe(1)
    expect(reached(10)).toBe(0)
  })

  // Tiles 3, 4 and 5 make up one row of arena2.
  it("meets a companion goal when the holder's other body stands on the tiles it marks", () => {
    const rowMet = (at: Record<number, number>) =>
      scoredAt(at)
        .goals()
        .find(({ owner, rule }) => owner === PHRAESTO && rule.goal === 'companion')!.met
    const rest = { [PERSEUS]: 1, [ORION]: 2, [DIONEL]: 7 }
    expect(rowMet({ [PHRAESTO]: 3, [ILLUSION]: 5, ...rest })).toBe(1)
    expect(rowMet({ [PHRAESTO]: 3, [ILLUSION]: 6, ...rest })).toBe(0)
  })

  // Tile 2 is the tile directly behind tile 7.
  it("reads a tile rule from the holder's other body when the rule acts from there", () => {
    const data = { ...DATA, lists: { ...DATA.lists, support: [PERSEUS] } }
    const contractMet = (at: Record<number, number>) =>
      scoredAt(at, data)
        .goals()
        .find(({ owner, rule }) => owner === PHRAESTO && rule.from === 'companion')!.met
    const rest = { [PERSEUS]: 2, [ORION]: 1, [DIONEL]: 3 }
    expect(contractMet({ [PHRAESTO]: 13, [ILLUSION]: 7, ...rest })).toBe(1)
    expect(contractMet({ [PHRAESTO]: 7, [ILLUSION]: 13, ...rest })).toBe(0)
  })

  // Tile 2 is the tile directly behind tile 7.
  it('gives a hero the list does not rank first the others share, and a phantimal none', () => {
    const data = { ...DATA, lists: { ...DATA.lists, ultimate: [ORION] } }
    const team = { heroes: [PHRAESTO, ORION, PERSEUS, DIONEL, ALNA], phantimal: WEDGE_OF_MATTER }
    const contractMet = (behind: number) => {
      const board = new PlacementBoard(team, MAP, PLACEMENT_LOOKUPS)
      const scorer = new PlacementScorer(board, team, data)
      const fixed = new Map([
        [PHRAESTO, 7],
        [behind, 2],
      ])
      const free = board.tiles.filter((tile) => ![...fixed.values()].includes(tile))
      board.place(board.units.map((unit) => fixed.get(unit) ?? free.shift()!))
      return scorer
        .goals()
        .find(({ owner, rule }) => owner === PHRAESTO && rule.tile === 'behind' && !rule.from)!.met
    }
    expect(contractMet(ORION)).toBe(1)
    expect(contractMet(PERSEUS)).toBe(0.9)
    expect(contractMet(WEDGE_OF_MATTER)).toBe(0)
  })

  // Orion is not on Alna's list, so her goal earns nothing on him, yet her
  // Winter Warrior still has a hero. Tiles 3 and 5 are the row of tile 4.
  it('keeps a hard target rule on any hero of the team, and never on a phantimal', () => {
    const heroes = [ALNA, SYLPHIRA, ORION, PERSEUS, DIONEL]
    const scoreAt = (team: PlacementTeam, at: Record<number, number>) => {
      const board = new PlacementBoard(team, MAP, PLACEMENT_LOOKUPS)
      const scorer = new PlacementScorer(board, team, DATA)
      const free = board.tiles.filter((tile) => !Object.values(at).includes(tile) && tile !== 3)
      board.place(board.units.map((unit) => at[unit] ?? free.pop()!))
      return { ...scorer.score(), met: metOf(scorer, ALNA) }
    }
    expect(scoreAt({ heroes }, { [ALNA]: 4, [ORION]: 5 })).toMatchObject({ kept: 1, met: 0 })
    expect(scoreAt({ heroes }, { [ALNA]: 4, [SYLPHIRA]: 5 })).toMatchObject({ kept: 1, met: 1 })
    const marked = { heroes, phantimal: WEDGE_OF_MATTER }
    expect(scoreAt(marked, { [ALNA]: 4, [WEDGE_OF_MATTER]: 5 }).kept).toBe(0)
  })

  // Tephesia's ultimate cuts the range of the hero in front of her, tile 8 for
  // tile 3, to 1 tile. Her list names Zorya and takes every melee hero below
  // its line, Orion among them; Dionel is ranged and on the damage list.
  it('keeps a listed hard rule on a hero of its list alone, with no other list to fall back on', () => {
    const tephesia = [ZORYA, { line: true as const }, { every: { range: 'melee' as const } }]
    const data = { ...DATA, lists: { ...DATA.lists, tephesia } }
    const inFront = (hero: number, others: number[]) => {
      const tiles = [1, 2, 4, 5]
      const rest = others.map((other, i): [number, number] => [other, tiles[i]!])
      const at = { [TEPHESIA]: 3, [hero]: 8, ...Object.fromEntries(rest) }
      const scorer = scoredAt(at, data)
      return { kept: scorer.score().kept, met: metOf(scorer, TEPHESIA) }
    }
    expect(inFront(ZORYA, [ORION, DIONEL])).toEqual({ kept: 1, met: 1 })
    expect(inFront(ORION, [ZORYA, DIONEL])).toEqual({ kept: 1, met: 0 })
    expect(inFront(DIONEL, [ZORYA, ORION])).toEqual({ kept: 0, met: 0 })
    expect(inFront(DIONEL, [SENEA, ROLAN])).toEqual({ kept: 0, met: null })
  })

  // Sylphira and Rolan share a faction, as does the Wedge of Matter; Mehira is
  // of another. The twins stand on tiles 1 and 10, with tiles 4 and 7 between.
  it('keeps the twins rule with one hero between them, all there of one faction, and counts two as the whole', () => {
    const twinsScore = (team: PlacementTeam, between: number[]) => {
      const board = new PlacementBoard(team, MAP, PLACEMENT_LOOKUPS)
      const scorer = new PlacementScorer(board, team, DATA)
      const fixed = new Map([
        [TWINS, 1],
        [TWINS + COMPANION_ID_OFFSET, 10],
        ...between.map((unit, i): [number, number] => [unit, [4, 7][i]!]),
      ])
      const free = board.tiles.filter((tile) => ![1, 4, 7, 10].includes(tile))
      board.place(board.units.map((unit) => fixed.get(unit) ?? free.shift()!))
      const { kept, whole } = scorer.score()
      return { kept, whole }
    }
    const team = { heroes: [LILY_MAY, TWINS, MEHIRA, SYLPHIRA, ROLAN] }
    expect(twinsScore(team, [SYLPHIRA, ROLAN])).toEqual({ kept: 1, whole: 1 })
    expect(twinsScore(team, [SYLPHIRA])).toEqual({ kept: 1, whole: 0 })
    expect(twinsScore(team, [SYLPHIRA, MEHIRA])).toEqual({ kept: 0, whole: 0 })
    expect(twinsScore(team, [])).toEqual({ kept: 0, whole: 0 })
    const wedge = { ...team, phantimal: WEDGE_OF_MATTER }
    expect(twinsScore(wedge, [ROLAN, WEDGE_OF_MATTER])).toEqual({ kept: 1, whole: 0 })
    expect(twinsScore(wedge, [WEDGE_OF_MATTER])).toEqual({ kept: 0, whole: 0 })
  })

  // preset-sr3's tile 14 has no way to the enemy until a wall falls.
  it('takes the walled weight off for each melee hero on a tile with no way to the enemy', () => {
    const sr3 = presetLayout('preset-sr3')!
    const walledOff = (at: Record<number, number>) => {
      const goals = (walled: number) =>
        scoredAt(at, { ...DATA, weights: { ...DATA.weights, walled } }, sr3).score().goals
      return goals(0) - goals(5)
    }
    const rest = { [SENEA]: 2, [ROLAN]: 4, [MEHIRA]: 6 }
    expect(walledOff({ [ALNA]: 14, [DIONEL]: 1, ...rest })).toBeCloseTo(5)
    expect(walledOff({ [DIONEL]: 14, [ALNA]: 1, ...rest })).toBeCloseTo(0)
  })

  // Melee is a hero's own mark, not a range of 1. Read off the range, Korin, a
  // melee hero at a range of 2, counts as ranged.
  it('counts Korin among the melee heroes, and Zorya, also at a range of 2, among the ranged', () => {
    const melee = PLACEMENT_LOOKUPS.heroesMatching({ range: 'melee' })
    expect(melee).toContain(KORIN)
    expect(melee).not.toContain(ZORYA)
  })
})

describe('placement search', () => {
  const team = { heroes: [ALNA, SYLPHIRA, TAICHI, ORION, PERSEUS] }
  const data: PlacementData = {
    ...DATA,
    leans: { front: [SYLPHIRA, ORION], back: [] },
  }

  it('finds the best goals that trying every placement finds, and the same pick twice', () => {
    const searched = placeTeam(team, MAP, data, PLACEMENT_LOOKUPS)
    const full = placeTeam(team, MAP, data, PLACEMENT_LOOKUPS, { full: true })
    expect(searched.best).toEqual(full.best)
    expect(placeTeam(team, MAP, data, PLACEMENT_LOOKUPS).positions).toEqual(searched.positions)
  })

  // Frieren's magic, the Wedge of Matter's mark and Candleflame all want Gunnar
  // frontmost, 41 points with nobody behind him and no Hero Party; keeping
  // both hard rules earns 38.
  const HARD: PlacementData = {
    ...DATA,
    lists: {
      gunnar: [CONTESS],
      tank: [GUNNAR],
      'wedge-of-matter': [GUNNAR],
      haste: [SAIDA],
      damage: [SAIDA, FRIEREN],
    },
    weights: { ...DATA.weights, gunnar: 20, walled: 5 },
  }
  const party = { heroes: [SAIDA, GUNNAR, HIMMEL, FRIEREN, CONTESS] }

  it('keeps every hard rule where the points alone would break one', () => {
    const map = presetLayout('preset-sr3')!
    const team = { ...party, phantimal: WEDGE_OF_MATTER, artifact: CANDLEFLAME }
    const board = new PlacementBoard(team, map, PLACEMENT_LOOKUPS)
    const scorer = new PlacementScorer(board, team, HARD)
    const byPoints = new Map([
      [SAIDA, 8],
      [GUNNAR, 6],
      [HIMMEL, 2],
      [FRIEREN, 14],
      [CONTESS, 1],
      [WEDGE_OF_MATTER, 4],
    ])
    board.place(board.units.map((unit) => byPoints.get(unit) ?? 11))
    expect(scorer.score()).toMatchObject({ kept: 1, goals: 41 })

    const searched = placeTeam(team, map, HARD, PLACEMENT_LOOKUPS)
    expect(searched.best).toMatchObject({ kept: 2, goals: 38 })
    expect(searched.best).toEqual(
      placeTeam(team, map, HARD, PLACEMENT_LOOKUPS, { full: true }).best,
    )
  })

  // Frieren's magic and Isabella's companion both go to the frontmost ally,
  // best a tank: Sylphira there, with Rolan alone between the twins, earns 20
  // points; Sylphira and Rolan both between them earn the twins' 10.
  it('puts two heroes of one faction between the twins ahead of the points', () => {
    const team = { heroes: [FRIEREN, ISABELLA, SYLPHIRA, ROLAN, TWINS] }
    const data = { ...HARD, lists: { tank: [SYLPHIRA], damage: [FRIEREN] } }
    const board = new PlacementBoard(team, MAP, PLACEMENT_LOOKUPS)
    const scorer = new PlacementScorer(board, team, data)
    const byPoints = new Map([
      [FRIEREN, 1],
      [ISABELLA, 2],
      [SYLPHIRA, 10],
      [ROLAN, 6],
      [TWINS, 4],
      [TWINS + COMPANION_ID_OFFSET, 8],
    ])
    board.place(board.units.map((unit) => byPoints.get(unit)!))
    expect(scorer.score()).toMatchObject({ kept: 1, whole: 0, goals: 20 })

    const searched = placeTeam(team, MAP, data, PLACEMENT_LOOKUPS)
    expect(searched.best).toMatchObject({ kept: 1, whole: 1, goals: 10 })
    expect(searched.best).toEqual(
      placeTeam(team, MAP, data, PLACEMENT_LOOKUPS, { full: true }).best,
    )
  })

  // On arena2, with Contess behind Gunnar, only two of Aliceth's Brightfeather
  // on Contess, Frieren's defensive magic on Gunnar and the Wedge of Power's
  // Mark on Frieren hold at once. Were a Mark worth a hero's own rule, the
  // three pairs would tie and Aliceth's back lean would leave her rule unmet.
  it('puts the heroes’ own rules ahead of a Spirit Mark they clash with', () => {
    const team = { heroes: [ALICETH, GUNNAR, CONTESS, FRIEREN, HIMMEL], phantimal: WEDGE_OF_MATTER }
    const data = {
      ...HARD,
      lists: {
        aliceth: [CONTESS],
        gunnar: [CONTESS],
        tank: [GUNNAR],
        'wedge-of-matter': [GUNNAR],
        haste: [FRIEREN],
        damage: [FRIEREN],
      },
      leans: { front: [], back: [ALICETH] },
    }
    const searched = placeTeam(team, MAP, data, PLACEMENT_LOOKUPS)
    const board = new PlacementBoard(team, MAP, PLACEMENT_LOOKUPS)
    const scorer = new PlacementScorer(board, team, data)
    board.place(searched.positions)
    expect(metOf(scorer, ALICETH)).toBe(1)
    expect(metOf(scorer, FRIEREN)).toBe(1)
  })

  // arena1, with the heroes held: Saida leans front and stands in the back
  // half on tile 4, so the search counts no Mark on Saida. From tile 6 or 7
  // the Wedge of Power's Mark lands there; on 6 it would also take Contess's
  // place in Himmel's Hero Party.
  it('places the phantimal last, its Spirit Mark on a hero off its side and Himmel’s party left to the heroes', () => {
    const team = { ...party, phantimal: WEDGE_OF_MATTER }
    const data = { ...HARD, leans: { front: [SAIDA], back: [] } }
    const held = new Map([
      [SAIDA, 4],
      [GUNNAR, 16],
      [CONTESS, 9],
      [FRIEREN, 8],
      [HIMMEL, 12],
    ])
    const placed = placeTeam(team, presetLayout('arena1')!, data, PLACEMENT_LOOKUPS, { held })
    const power = placed.units.indexOf(WEDGE_OF_POWER)
    expect([6, 7]).not.toContain(placed.searched[power])
    expect(placed.positions[power]).toBe(7)
    expect(placed.positions[placed.units.indexOf(WEDGE_OF_MATTER)]).toBe(13)
  })

  // preset-sr2, Saida leaning front. The search rates 777 placements the same,
  // 38 points: it counts no Mark on Frieren, whom the Wedge of Matter's list
  // does not rank first. With Frieren in front of the Wedge its Mark lands on
  // her for half, 42 points as the Marks land. Both Marks land in full, for
  // 46, only with Saida in the back half.
  it('picks, among placements the search rates the same, one a Spirit Mark lands on with no hero off its side', () => {
    const team = { heroes: [SAIDA, GUNNAR, FRIEREN, CONTESS], phantimal: WEDGE_OF_MATTER }
    const data = { ...HARD, leans: { front: [SAIDA], back: [] } }
    const map = presetLayout('preset-sr2')!
    const board = new PlacementBoard(team, map, PLACEMENT_LOOKUPS)
    const scorer = new PlacementScorer(board, team, data)
    board.place(placeTeam(team, map, data, PLACEMENT_LOOKUPS).positions)
    expect(scorer.score(true).goals).toBe(42)
  })

  // On preset-sr1 a hero behind Gunnar and Himmel's Hero Party each have a
  // placement, and none has both.
  it('says whether a map has a placement that keeps all of a team’s hard rules', () => {
    const keeps = (map: string) =>
      effectPoints(party, presetLayout(map)!, HARD, PLACEMENT_LOOKUPS).keeps
    expect(keeps('preset-sr3')).toBe(true)
    expect(keeps('preset-sr1')).toBe(false)
  })

  it('keeps held units on their tiles and finds the best tiles for the rest', () => {
    const placed = placeTeam(team, MAP, data, PLACEMENT_LOOKUPS)
    const held = new Map(
      placed.units.flatMap((unit, i): [number, number][] =>
        unit === ORION || unit === PERSEUS ? [] : [[unit, placed.positions[i]!]],
      ),
    )
    const swapped = { heroes: [ALNA, SYLPHIRA, TAICHI, SENEA, DIONEL] }
    const searched = placeTeam(swapped, MAP, data, PLACEMENT_LOOKUPS, { held })
    const full = placeTeam(swapped, MAP, data, PLACEMENT_LOOKUPS, { held, full: true })
    const tiles = new Map(searched.units.map((unit, i) => [unit, searched.positions[i]]))
    for (const [unit, hexId] of held) expect(tiles.get(unit)).toBe(hexId)
    expect(searched.best).toEqual(full.best)
  })
})
