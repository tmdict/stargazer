import { expect, test } from 'vitest'

import { executePlaceCharacter } from '@/lib/characters/place'
import { loadCharacters } from '@/lib/dataLoader'
import { Grid } from '@/lib/grid'
import { MAPS } from '@/lib/maps'
import { BOARD_LOOKUPS } from '@/lib/opening/before'
import { playOpening } from '@/lib/opening/engine'
import { OPENING_IN_PACK, OPENING_TABLE } from '@/lib/opening/pack'
import { artifactTargetArrows } from '@/lib/skills/artifact'
import { getCharacterSkill, SkillManager, type OpeningProtection } from '@/lib/skills/skill'
import { PROTECTIONS } from '@/lib/skills/utils/check'
import { Team } from '@/lib/types/team'
import { NO_LOOKUPS, placeOnTile } from '../fixtures/skills'

const { ALLY, ENEMY } = Team
const ids = new Map(loadCharacters().map((hero) => [hero.name, hero.id]))

const kept = (type: OpeningProtection['type'], everyone = false): OpeningProtection => ({
  type,
  on: 'self',
  everyone,
  needsTarget: false,
})

// A hero on 9 among units with no skill, some of them protected as the battle
// begins, by tile. Returns the tiles its arrows reach and those passed over.
function aim(hero: string, tiles: Record<number, OpeningProtection | null>) {
  const id = ids.get(hero)!
  const grid = new Grid()
  const lookups = {
    ...NO_LOOKUPS,
    opensWith: (unit: number) => [tiles[unit - 9000]].flatMap((one) => one ?? []),
  }
  const skillManager = new SkillManager(lookups)
  placeOnTile(grid, 9, id, ALLY)
  for (const tile of Object.keys(tiles).map(Number)) {
    placeOnTile(grid, tile, 9000 + tile, tile < 20 ? ALLY : ENEMY)
  }
  const ctx = { grid, hexId: 9, team: ALLY, characterId: id, skillManager, lookups }
  getCharacterSkill(id)!.onActivate(ctx)
  const target = skillManager.getSkillTarget(id, ALLY)
  return {
    reached: (target?.metadata?.arrows ?? []).map((arrow) => arrow.toHexId),
    passedOver: target?.passedOver ?? [],
    enlightening: artifactTargetArrows(grid, ALLY, 'enlightening', skillManager).map(
      ({ toHex, passedOver }) => [toHex.getId(), passedOver],
    ),
  }
}

test('a teammate nobody can pick is passed over, by a hero and by an artifact', () => {
  const nobody = kept('invincible', true)
  expect(aim('pandora', { 1: nobody, 4: null })).toEqual({
    reached: [4],
    passedOver: [1],
    enlightening: [
      [1, true],
      [4, false],
    ],
  })
  expect(aim('pandora', { 1: kept('invincible'), 4: null })).toMatchObject({
    reached: [1],
    passedOver: [],
  })
  // With nobody else left there is still the one passed over to show.
  expect(aim('pandora', { 1: nobody })).toMatchObject({ reached: [], passedOver: [1] })
})

test('an enemy picked last is picked once the others cannot be', () => {
  const last = kept('low-priority')
  expect(aim('bonnie', { 45: last, 40: null })).toMatchObject({ reached: [40], passedOver: [45] })
  expect(aim('bonnie', { 45: kept('invincible'), 40: last })).toMatchObject({
    reached: [40],
    passedOver: [45],
  })
})

// Lorsan's arrow also marked the enemy left over as one nobody can pick.
test('a pick of two that lacks its second passes over only the protected one', () => {
  expect(aim('lorsan', { 37: kept('invincible'), 40: null })).toMatchObject({
    reached: [],
    passedOver: [37],
  })
})

test('Nara pulls a protected enemy when all of them are', () => {
  const firm = kept('unaffected')
  expect(aim('nara', { 37: firm, 45: null })).toMatchObject({ reached: [45], passedOver: [37] })
  expect(aim('nara', { 37: firm, 45: firm })).toMatchObject({ reached: [37], passedOver: [] })
})

// The boards' arrows read who is protected from the table, and the Opening list
// plays it: one that moved on alone would leave the two at odds.
test.runIf(OPENING_IN_PACK)(
  'the boards and the Opening list agree on who is protected before anyone acts',
  () => {
    const units = Object.entries({
      pandora: 9,
      scarlita: 1,
      kazim: 13,
      tephesia: 4,
      damian: 10,
      gunnar: 37,
      aurora: 44,
      frieren: 40,
      zorya: 33,
      thane: 41,
    }).map(([hero, tile]) => ({ id: ids.get(hero)!, tile, team: tile < 20 ? ALLY : ENEMY }))
    const map = MAPS.arena1!
    const grid = new Grid(undefined, map)
    const skills = new SkillManager(BOARD_LOOKUPS)
    for (const { id, tile, team } of units) executePlaceCharacter(grid, skills, tile, id, team)
    const onBoard = skills.protectionsOn(grid, { side: 'enemy', passesOver: PROTECTIONS })

    const { steps } = playOpening({ map, units, attacker: ALLY, table: OPENING_TABLE })
    const played = steps.filter(({ when }) => when === 'before').at(-1)!.board
    const types = (found: readonly { type: string }[] = []) => found.map(({ type }) => type).sort()
    expect(units.map(({ tile }) => types(onBoard.get(tile)))).toEqual(
      units.map(({ tile }) => types(played.find((unit) => unit.start === tile)!.protections)),
    )
  },
)
