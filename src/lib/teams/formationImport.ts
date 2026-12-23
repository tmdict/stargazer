/* Formation shots in the match import: the map a shot's lit tiles name, who
 * stands on each tile it shows, and the side that makes. A board's heroes and
 * their upgrades come from its result shot when there is one, else from the
 * formation's own card row; with neither, from the portraits alone. The units
 * are matched against that lineup with the companions and phantimal it can
 * bring, so a portrait only has to tell a handful of units apart. It also
 * holds the placing rules both reviews share, a formation shot's and a replay
 * frame's: the order a side's units are placed in and which picks count. Pure
 * data mapping, joined to the result shots by teamImport. */

import { isBaseHeroId } from '@/lib/characters/character'
import { companionIdsOf } from '@/lib/characters/companion'
import { inPhantimalBand, isPhantimalId, phantimalOwnerId } from '@/lib/characters/phantimal'
import { BASE_TEAM_SIZE } from '@/lib/grid'
import type { FormationReading, UnitReading } from '@/lib/import/screens/formation/types'
import { deploymentTiles, MAPS } from '@/lib/maps'
import type { SideLoadBoard, SideLoadCompanion } from './sideLoad'
import type { LineupEntry } from './teamImport'

// ---------- the map ----------

/* The map a formation shot shows: the first candidate whose deployment tiles
 * for the shown side are exactly the lit tiles, where a tile a portrait
 * hides counts either way and every unit stands on one of them. Null when
 * none fits. */
export function identifyMap(
  reading: FormationReading,
  candidates: readonly string[],
): string | null {
  if (reading.side === null) return null
  const lit = new Set(reading.tiles)
  const open = new Set(reading.unclear)
  for (const key of candidates) {
    if (!MAPS[key]) continue
    const tiles = deploymentTiles(key, reading.side)
    const fits =
      reading.tiles.every((id) => tiles.has(id)) &&
      reading.units.every((unit) => tiles.has(unit.hexId)) &&
      [...tiles].every(
        (id) => lit.has(id) || open.has(id) || reading.units.some((u) => u.hexId === id),
      )
    if (fits) return key
  }
  return null
}

// ---------- the units ----------

// A unit a side can field, and the reference its portrait ranks under: its
// own picture, which a skill's companions share under the first one's id.
interface Slot {
  unitId: number
  art: number
  owner: number | null
}

const slotsOf = (ownerId: number): Slot[] => {
  const companions = companionIdsOf(ownerId)
  return [
    { unitId: ownerId, art: ownerId, owner: null },
    ...companions.map((unitId) => ({ unitId, art: companions[0]!, owner: ownerId })),
  ]
}

const scoreOf = (unit: UnitReading, art: number): number =>
  unit.candidates.reduce(
    (best, c) => (c.characterId === art && c.score > best ? c.score : best),
    -Infinity,
  )

// A portrait goes to a unit only at this score or above; the lineup leaves
// few units to choose from, so even a weak match is usually the right one.
const ASSIGN_FLOOR = 0.2
// A phantimal stands on the board when some portrait matches its art better
// than any hero's, and this well: on every capture measured the phantimal's
// own portrait does (0.84 to 0.96), while a hero's can resemble phantimal art
// more than the floor yet still matches a hero better.
const PHANTIMAL_FLOOR = 0.6
// A match is sure when it scores this well and leads every unit of other art
// by this much; else it waits for review. Against its own family's other art
// (an owner and the companions its skill or phantimal brings) taken by another
// portrait, the lead is what swapping the two portraits would lose: Phraesto's
// shadow is drawn in his likeness, so each portrait alone leads the other's
// art by 0.05 to 0.08, while the pair together leads the swap by over 0.1.
export const SURE_SCORE = 0.6
const SURE_MARGIN = 0.08

type UnitState = 'sure' | 'review' | 'none'

export interface UnitAssignment {
  // The unit the portrait is taken for; null when it is none of the side's.
  unitId: number | null
  state: UnitState
}

/* Each portrait's unit among the lineup's heroes, their companions and the
 * phantimal the portraits show, when the heroes qualify for it, best matches
 * first; a review pick (a unit id, or null for none) stands as made while the
 * side can field it, and counts again once it can. Companions of one owner
 * that share an image cannot be told apart, so they take their ids in tile
 * order. */
export function assignUnits(
  units: readonly UnitReading[],
  heroIds: readonly number[],
  overrides: Readonly<Record<number, number | null>>,
  phantimalFits: (phantimalId: number) => boolean,
): UnitAssignment[] {
  const pool = heroIds.flatMap(slotsOf)
  // A portrait showing a phantimal the heroes do not qualify for is none of
  // the side's units, rather than a hero taken by elimination.
  const unfit = new Set<number>()
  let phantimal: { id: number; score: number } | null = null
  for (const [i, unit] of units.entries()) {
    const top = unit.candidates[0]
    if (!top || !isPhantimalId(top.characterId) || top.score < PHANTIMAL_FLOOR) continue
    if (!phantimalFits(top.characterId)) unfit.add(i)
    else if (!phantimal || top.score >= phantimal.score) {
      phantimal = { id: top.characterId, score: top.score }
    }
  }
  if (phantimal) pool.push(...slotsOf(phantimal.id))

  const fieldable = (unitId: number): boolean =>
    inPhantimalBand(unitId)
      ? phantimalFits(phantimalOwnerId(unitId))
      : pool.some((slot) => slot.unitId === unitId)
  const picks = units.map((_, i) => {
    const pick = overrides[i]
    return pick === undefined || pick === null || fieldable(pick) ? pick : undefined
  })
  const taken = new Set<number>()
  const out: UnitAssignment[] = picks.map((pick) => {
    if (pick === undefined) return { unitId: null, state: 'none' }
    if (pick !== null) taken.add(pick)
    return { unitId: pick, state: 'sure' }
  })
  const pairs: { i: number; slot: Slot; score: number }[] = []
  units.forEach((unit, i) => {
    if (picks[i] !== undefined || unfit.has(i)) return
    for (const slot of pool) {
      const score = scoreOf(unit, slot.art)
      if (score >= ASSIGN_FLOOR) pairs.push({ i, slot, score })
    }
  })
  pairs.sort((a, b) => b.score - a.score)
  const done = new Set<number>()
  const matched: { i: number; slot: Slot; score: number }[] = []
  for (const { i, slot, score } of pairs) {
    if (done.has(i) || taken.has(slot.unitId)) continue
    done.add(i)
    taken.add(slot.unitId)
    matched.push({ i, slot, score })
  }
  const familyOf = (slot: Slot): number => slot.owner ?? slot.unitId
  // The portraits a swap is weighed with: those matched, and those picked in review.
  const placed = [
    ...matched,
    ...picks.flatMap((pick, i) => {
      const slot = pool.find((s) => s.unitId === pick)
      return slot ? [{ i, slot, score: Math.max(-1, scoreOf(units[i]!, slot.art)) }] : []
    }),
  ]
  for (const { i, slot, score } of matched) {
    const lead = Math.min(
      ...pool
        .filter((s) => s.art !== slot.art)
        .flatMap((s) => {
          const own = score - scoreOf(units[i]!, s.art)
          const partners =
            familyOf(s) === familyOf(slot) ? placed.filter((m) => m.slot.art === s.art) : []
          if (!partners.length) return [own]
          return partners.map((m) => {
            const swap = own + m.score - scoreOf(units[m.i]!, slot.art)
            // A pick stands whatever its likeness, so it only adds to the lead.
            return picks[m.i] === undefined ? swap : Math.max(own, swap)
          })
        }),
    )
    const sure = score >= SURE_SCORE && lead >= SURE_MARGIN
    out[i] = { unitId: slot.unitId, state: sure ? 'sure' : 'review' }
  }
  // A portrait left over is still one of the side's units, and one with no
  // likeness to its own art (an outfit the data pack lacks) is matched last by
  // elimination, for review.
  const leftover = units.flatMap((unit, i) =>
    out[i]!.state === 'none' && picks[i] === undefined && !unfit.has(i)
      ? pool
          .filter((slot) => !taken.has(slot.unitId))
          .map((slot) => ({ i, slot, score: Math.max(-1, scoreOf(unit, slot.art)) }))
      : [],
  )
  leftover.sort((a, b) => b.score - a.score)
  for (const { i, slot } of leftover) {
    if (done.has(i) || taken.has(slot.unitId)) continue
    done.add(i)
    taken.add(slot.unitId)
    out[i] = { unitId: slot.unitId, state: 'review' }
  }

  // Interchangeable companions in tile order.
  const siblings = new Map<string, number[]>()
  out.forEach((a, i) => {
    const slot = pool.find((s) => s.unitId === a.unitId)
    if (!slot || slot.owner === null) return
    const key = `${slot.owner}:${slot.art}`
    siblings.set(key, [...(siblings.get(key) ?? []), i])
  })
  for (const indices of siblings.values()) {
    const ids = indices.map((i) => out[i]!.unitId!).sort((a, b) => a - b)
    const byTile = [...indices].sort((a, b) => units[a]!.hexId - units[b]!.hexId)
    byTile.forEach((i, k) => {
      out[i] = { ...out[i]!, unitId: ids[k]! }
    })
  }
  return out
}

/* A lineup from the portraits alone, for a board with neither a result shot
 * nor a card row: the heroes picked in review, then the best hero of each
 * portrait without a pick, surest portraits first. A portrait that matches a
 * companion or a phantimal best names no hero, since it resembles one well
 * enough to fill a free place. One whose best hero is already taken and spawns
 * companions is taken for one of them rather than for another hero. */
export function heroesFromUnits(
  units: readonly UnitReading[],
  overrides: Readonly<Record<number, number | null>>,
): number[] {
  const picked = Object.values(overrides).filter(
    (id): id is number => id !== null && isBaseHeroId(id),
  )
  const heroes = [...new Set(picked)]
  const ranked = units
    .filter((_, i) => overrides[i] === undefined)
    .flatMap(({ candidates }) => {
      const top = candidates[0]
      return top && isBaseHeroId(top.characterId) ? [{ top, candidates }] : []
    })
    .sort((a, b) => b.top.score - a.top.score)
  for (const { top, candidates } of ranked) {
    if (heroes.length >= BASE_TEAM_SIZE) break
    if (heroes.includes(top.characterId) && companionIdsOf(top.characterId).length > 0) continue
    const pick = candidates.find(
      (c) =>
        isBaseHeroId(c.characterId) && c.score >= SURE_SCORE && !heroes.includes(c.characterId),
    )
    if (pick) heroes.push(pick.characterId)
  }
  return heroes
}

/* The hero a portrait's pick takes out of a lineup the portraits name: the
 * lineup without the pick, less the lineup with it. The portrait's choices keep
 * offering the hero, so that the pick can be undone. */
export function heroesPickedAway(
  units: readonly UnitReading[],
  overrides: Readonly<Record<number, number | null>>,
  index: number,
): number[] {
  if (overrides[index] === undefined) return []
  const others = Object.fromEntries(Object.entries(overrides).filter(([i]) => Number(i) !== index))
  const lineup = heroesFromUnits(units, overrides)
  return heroesFromUnits(units, others).filter((id) => !lineup.includes(id))
}

// ---------- the side ----------

// A unit seen on a tile: a formation shot's portrait as assigned, or a pick
// made in a review. A null unit is none of the side's.
export interface PlacedUnit {
  unitId: number | null
  hexId: number
}

// A unit seen, without a tile when its board lacks the one it was seen on.
export type SeenUnit = Pick<PlacedUnit, 'unitId'> & Partial<Pick<PlacedUnit, 'hexId'>>

// A formation shot's portraits as the units they are taken for.
export function assignedPortraits(
  units: readonly UnitReading[],
  assignments: readonly UnitAssignment[],
): PlacedUnit[] {
  return units.map((unit, i) => ({ unitId: assignments[i]?.unitId ?? null, hexId: unit.hexId }))
}

// The phantimal a side fields from the units seen on its tiles: one seen
// itself, else the owner of a companion seen, which exists only with it.
function fieldedPhantimal(unitIds: readonly (number | null)[]): number | null {
  const band = unitIds.filter((id): id is number => id !== null && inPhantimalBand(id))
  const id = band.find(isPhantimalId) ?? band[0]
  return id === undefined ? null : phantimalOwnerId(id)
}

// The phantimal the board gives a side that fields none it was shown: the
// first its lineup qualifies for, which a side's options hold in data order.
const lineupPhantimal = (options: readonly number[]): number | null =>
  options.find(isPhantimalId) ?? null

// The units a side places in turn on a screenshot's tiles: its heroes, then its
// phantimal, each with its companions. The phantimal is the one seen or picked,
// else `fallback`, the one the plan leaves the board to give the side.
function placingOrder(
  heroes: readonly number[],
  picked: readonly number[],
  fallback: number | null,
): number[] {
  const phantimal = fieldedPhantimal(picked) ?? fallback
  return [...heroes, ...(phantimal === null ? [] : [phantimal])].flatMap((unitId) => [
    unitId,
    ...companionIdsOf(unitId),
  ])
}

/* A replay frame side's picks that count, those of units the side fields,
 * and its placing order from them. A pick of a unit the side no longer
 * fields, after a swap or a lineup edit, is hidden and counts again once the
 * side fields its unit. A phantimal left unpicked comes from the lineup, so it
 * is in the order from the start. Shared by the replay review and its card's
 * count. */
export function replayPlacing(
  heroes: readonly number[],
  options: readonly number[],
  picks: Readonly<Record<number, number>>,
): { order: number[]; picks: Map<number, number> } {
  const counted = new Map(
    Object.entries(picks)
      .filter(([, unitId]) => options.includes(unitId))
      .map(([hexId, unitId]) => [Number(hexId), unitId] as const),
  )
  return {
    order: placingOrder(heroes, [...counted.values()], lineupPhantimal(options)),
    picks: counted,
  }
}

/* A side's tile picks after picking a unit for a tile, or clearing it (null).
 * A unit starts on one tile, so it leaves any other, and the tile's previous
 * unit comes off it. A side fields one phantimal, so a unit of another
 * phantimal takes the place of the side's earlier phantimal picks. */
export function withTilePick(
  picks: Readonly<Record<number, number>>,
  hexId: number,
  unitId: number | null,
): Record<number, number> {
  const otherPhantimal = (picked: number): boolean =>
    unitId !== null &&
    inPhantimalBand(unitId) &&
    inPhantimalBand(picked) &&
    phantimalOwnerId(picked) !== phantimalOwnerId(unitId)
  const next: Record<number, number> = Object.fromEntries(
    Object.entries(picks).filter(
      ([hex, picked]) => Number(hex) !== hexId && picked !== unitId && !otherPhantimal(picked),
    ),
  )
  if (unitId !== null) next[hexId] = unitId
  return next
}

// The units a side can field: its heroes with their companions, and the
// phantimals its heroes qualify for (`fits`, the board's faction rule) with
// theirs.
export function fieldableUnits(
  heroes: readonly number[],
  phantimals: readonly number[],
  fits: (phantimalId: number) => boolean,
): number[] {
  return [...heroes, ...phantimals.filter(fits)].flatMap((id) => [id, ...companionIdsOf(id)])
}

// Whether a unit may join the units seen, which field at most one phantimal.
const ofFieldedPhantimal = (unitId: number, seen: readonly (number | null)[]): boolean => {
  const phantimal = fieldedPhantimal(seen)
  return phantimal === null || !inPhantimalBand(unitId) || phantimalOwnerId(unitId) === phantimal
}

/* Whether a formation shot's review may pick a unit for a tile: one no
 * portrait is taken for, and while the portraits field a phantimal, none of
 * another phantimal's, which would take the place of the one shown. */
function pickableUnit(unitId: number, shown: readonly (number | null)[]): boolean {
  return !shown.includes(unitId) && ofFieldedPhantimal(unitId, shown)
}

/* The units a formation shot's portrait may be taken for: the side's units,
 * less another phantimal's family while the other portraits field one. The
 * unit it is taken for stays offered, so a reading of two phantimals can be
 * corrected on either portrait. */
export function portraitOptions(
  options: readonly number[],
  assigned: readonly (number | null)[],
  index: number,
): number[] {
  const others = assigned.filter((_, i) => i !== index)
  return options.filter(
    (unitId) => unitId === assigned[index] || ofFieldedPhantimal(unitId, others),
  )
}

/* A formation shot's review picks that place a unit: one the review may pick,
 * on a tile no portrait stands on. Shared by the plan and the review, so the
 * review shows what Save as New places. */
export function placedPicks(
  picks: Readonly<Record<number, number>>,
  portraits: readonly PlacedUnit[],
): { unitId: number; hexId: number }[] {
  const shown = portraits.map((u) => u.unitId)
  return Object.entries(picks).flatMap(([hex, unitId]) => {
    const hexId = Number(hex)
    return pickableUnit(unitId, shown) && !portraits.some((u) => u.hexId === hexId)
      ? [{ unitId, hexId }]
      : []
  })
}

/* The units a formation shot's review places on free tiles: the side's
 * placing order less the units portraits are taken for, the units it may
 * pick, and the picks that place one. A unit the side cannot field, such as
 * a phantimal its heroes stopped qualifying for, fields nothing. A shot that
 * shows every hero and no phantimal fields none; one short of heroes may have
 * lost its phantimal with them, so it places the lineup's (as the plan does).
 * `holds`: whether the board has a tile; a portrait or a pick on one it lacks
 * leaves its unit to place. Shared by the review and its card's count. */
export function missingUnits(
  lineup: readonly number[],
  portraits: readonly PlacedUnit[],
  options: readonly number[],
  picks: Readonly<Record<number, number>>,
  holds: (hexId: number) => boolean,
): { order: number[]; options: number[]; picks: Map<number, number> } {
  const standing = portraits.filter((u) => holds(u.hexId))
  const shown = standing.map((u) => u.unitId)
  const pickable = options.filter((unitId) => pickableUnit(unitId, shown))
  const placed = new Map(
    placedPicks(picks, standing)
      .filter(({ unitId, hexId }) => holds(hexId) && pickable.includes(unitId))
      .map(({ hexId, unitId }) => [hexId, unitId] as const),
  )
  const seen = portraits.map((u) => u.unitId)
  const short = lineup.some((unitId) => !seen.includes(unitId))
  const order = placingOrder(
    lineup,
    [...shown, ...placed.values(), ...seen].filter(
      (id): id is number => id !== null && options.includes(id),
    ),
    short ? lineupPhantimal(options) : null,
  ).filter((unitId) => !shown.includes(unitId))
  return { order, options: pickable, picks: placed }
}

/* One side of a board as the side-load places it: each hero with its
 * upgrades on the tile it was seen on, or on a random free tile when it was
 * not; the companions and phantimal seen, the phantimal on a random free tile
 * when it or its companion was seen without one; and the artifact. */
export function formationSide(
  seen: readonly SeenUnit[],
  heroes: readonly LineupEntry[],
  artifact: number | null,
): SideLoadBoard {
  const tileOf = (unitId: number): number | undefined =>
    seen.find((u) => u.unitId === unitId)?.hexId
  const mains = heroes.map(({ characterId, attrs }) => ({
    unitId: characterId,
    hexId: tileOf(characterId),
    attrs,
  }))
  const owners = heroes.map((h) => h.characterId)
  const phantimalId = fieldedPhantimal(seen.map((u) => u.unitId))
  if (phantimalId !== null) owners.push(phantimalId)
  const companions: SideLoadCompanion[] = owners.flatMap((owner) =>
    companionIdsOf(owner).flatMap((unitId) => {
      const hexId = tileOf(unitId)
      return hexId === undefined ? [] : [{ unitId, hexId, mainUnitId: owner }]
    }),
  )
  return {
    mains,
    companions,
    phantimal: phantimalId === null ? null : { unitId: phantimalId, hexId: tileOf(phantimalId) },
    artifact,
  }
}
