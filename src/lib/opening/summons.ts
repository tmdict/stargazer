/* The units that join a battle at its start, by the id a hero's companion of
 * that number has: the text keys of their name, for one and for several, and
 * their picture, or none where the hero's own stands in. */

import { decomposeUnitId } from '@/lib/characters/unitBand'

interface Summon {
  name: string
  several?: string
  image?: string
}

const ROYAL_GUARD: Summon = {
  name: 'royal-guard',
  several: 'royal-guards',
  image: 'peggy-guard',
}
const DEAD_TIDE_WARRIOR: Summon = {
  name: 'dead-tide-warrior',
  several: 'dead-tide-warriors',
  image: 'hodgkin-warrior',
}
const TOMBSTONE: Summon = { name: 'tombstone', several: 'tombstones' }

const SUMMONS: Readonly<Record<number, Summon>> = {
  10008: { name: 'elona' },
  10012: { name: 'toy-chariot' },
  10018: TOMBSTONE,
  20018: TOMBSTONE,
  10047: { name: 'spiny' },
  10062: DEAD_TIDE_WARRIOR,
  20062: DEAD_TIDE_WARRIOR,
  10077: { name: 'aquarius' },
  10081: { name: 'stitchy' },
  30089: { name: 'gun-turret' },
  10103: { name: 'sonny' },
  10119: ROYAL_GUARD,
  20119: ROYAL_GUARD,
  10130: { name: 'baden-phantom' },
  10133: { name: 'guillotine' },
}

export const summonOf = (id: number): Summon | undefined => SUMMONS[decomposeUnitId(id).localId]
