import { type Grid, type GridTile } from '../grid'
import { State } from '../types/state'
import { Team } from '../types/team'
import { companionLocalId, inPhantimalBand, isPhantimalId } from './phantimal'
import { isPlaceholderId } from './placeholder'
import { isSynergyHeroId, toSynergyId } from './synergy'
import { isTrialHeroId } from './trial'
import { decomposeUnitId } from './unitBand'
import { COMPANION_ID_OFFSET, PHANTIMAL_ID_OFFSET } from './unitIds'

// Character queries

export function getCharacter(grid: Grid, hexId: number): number | undefined {
  return grid.getTileById(hexId).characterId
}

export function hasCharacter(grid: Grid, hexId: number): boolean {
  return getCharacter(grid, hexId) !== undefined
}

function tileHasCharacter(tile: GridTile): boolean {
  return tile.characterId !== undefined
}

export function getCharacterTeam(grid: Grid, hexId: number): Team | undefined {
  return grid.getTileById(hexId).team
}

export function findCharacterHex(grid: Grid, characterId: number, team: Team): number | null {
  for (const tile of grid.getAllTiles()) {
    if (tile.characterId === characterId && tile.team === team) {
      return tile.hex.getId()
    }
  }
  return null
}

export function getCharacterCount(grid: Grid): number {
  let count = 0
  for (const tile of grid.getAllTiles()) {
    if (tileHasCharacter(tile)) {
      count++
    }
  }
  return count
}

export function getCharacterPlacements(grid: Grid): Map<number, number> {
  const placements = new Map<number, number>()
  for (const tile of grid.getAllTiles()) {
    if (tileHasCharacter(tile)) {
      placements.set(tile.hex.getId(), tile.characterId!)
    }
  }
  return placements
}

export function getTilesWithCharacters(grid: Grid): GridTile[] {
  return grid.getAllTiles().filter(tileHasCharacter)
}

export function getTilesWithCharactersByTeam(grid: Grid, team: Team): GridTile[] {
  return grid.getAllTiles().filter((tile) => tileHasCharacter(tile) && tile.team === team)
}

// A base hero, as opposed to a skill-spawned companion, a seasonal phantimal, or
// a synergy-band or Trial-band unit. One comparison covers all: companion ids
// are N * COMPANION_ID_OFFSET + base and the other bands sit higher still, so
// every non-base unit lands at or above the offset.
export function isBaseHeroId(characterId: number): boolean {
  return characterId < COMPANION_ID_OFFSET
}

// Identity for hero-only surfaces (hero card, paragon): isBaseHeroId alone
// admits the placeholder band.
export function isRealHeroId(characterId: number): boolean {
  return isBaseHeroId(characterId) && !isPlaceholderId(characterId)
}

// A hero standing on a board in its own right, the unit the hero card lists and
// per-hero values belong to: a real hero or a Trial copy of one. A synergy copy
// is left out, since it carries no values.
export function isHeroUnit(unitId: number): boolean {
  return isRealHeroId(unitId) || isTrialHeroId(unitId)
}

// A skill-spawned companion in any band (base, phantimal, synergy or Trial),
// read on the band-local id. An id above every band comes back unstripped, and the
// upper bound stops it reading as a companion.
export function isCompanionId(unitId: number): boolean {
  const localId = companionLocalId(unitId)
  return localId >= COMPANION_ID_OFFSET && localId < PHANTIMAL_ID_OFFSET
}

// The hero a unit identifies as on every surface (name, art, faction, class):
// a synergy copy, a Trial copy or a companion in any hero band resolves to the
// base hero it derives from. Phantimal-band units have no base hero; callers branch on
// inPhantimalBand first.
export function toBaseHeroId(unitId: number): number {
  return decomposeUnitId(unitId).localId % COMPANION_ID_OFFSET
}

// Team management

export function getOpposingTeam(team: Team): Team {
  return team === Team.ALLY ? Team.ENEMY : Team.ALLY
}

export function getMaxTeamSize(grid: Grid, team: Team): number {
  return grid.maxTeamSizes.get(team) || 5
}

export function setMaxTeamSize(grid: Grid, team: Team, size: number): boolean {
  const maxPossibleSize = grid.getAllTiles().length
  if (!Number.isInteger(size) || size <= 0 || size > maxPossibleSize) {
    return false
  }
  grid.maxTeamSizes.set(team, size)
  return true
}

export function isCharacterOnTeam(grid: Grid, characterId: number, team: Team): boolean {
  return findCharacterHex(grid, characterId, team) !== null
}

export function getAvailableTeamSize(grid: Grid, team: Team): number {
  // Phantimals (with any companion they spawn) and synergy heroes occupy tiles
  // but don't hold a team slot (the synergy hero is the friend-assist "+1";
  // companions it spawns count like any other, balanced by their skill's
  // capacity bump).
  let occupied = 0
  for (const { characterId, team: side } of grid.getAllTiles()) {
    if (
      characterId !== undefined &&
      side === team &&
      !inPhantimalBand(characterId) &&
      !isSynergyHeroId(characterId)
    ) {
      occupied++
    }
  }
  return getMaxTeamSize(grid, team) - occupied
}

export function canPlaceCharacterOnTeam(grid: Grid, characterId: number, team: Team): boolean {
  // Phantimals and their companions hold no slot, and the placement layer caps
  // phantimals at one per team, so capacity/duplicate checks don't apply. A
  // companion still can't be placed directly (executePlaceCharacter refuses
  // companion ids); this lets its skill spawn, move and restore it on a full team.
  if (inPhantimalBand(characterId)) return true
  // The synergy hero replaces capacity and duplicate checks with its own cap of
  // one per team; its offset id keeps every duplicate check blind to it. Its
  // companions fall through to the normal companion rules.
  if (isSynergyHeroId(characterId)) return synergySlotFree(grid, team)
  const available = getAvailableTeamSize(grid, team)
  if (available <= 0) return false
  // Placeholders consume capacity like heroes but skip the duplicate check:
  // copies repeat freely (see placeholder.ts).
  if (isPlaceholderId(characterId)) return true
  return !isCharacterOnTeam(grid, characterId, team)
}

// Which id a picker click of baseId should place: the base id when it passes the
// normal gate, else the synergy copy when the affordance is on and the team's
// slot is free, else nothing. The single decision point for every placement
// entry (click, tap, popup, drag), so hover cues and drops can't disagree.
export function resolvePlacement(
  grid: Grid,
  baseId: number,
  team: Team,
  synergyOn: boolean,
): number | null {
  if (canPlaceCharacterOnTeam(grid, baseId, team)) return baseId
  const synergyId = toSynergyId(baseId)
  if (synergyOn && canPlaceCharacterOnTeam(grid, synergyId, team)) return synergyId
  return null
}

// Hex of the team's synergy hero, or null; the assist slot is capped at one per
// team.
export function findTeamSynergyHex(grid: Grid, team: Team): number | null {
  for (const tile of grid.getAllTiles()) {
    if (tile.team === team && tile.characterId !== undefined && isSynergyHeroId(tile.characterId)) {
      return tile.hex.getId()
    }
  }
  return null
}

export function synergySlotFree(grid: Grid, team: Team): boolean {
  return findTeamSynergyHex(grid, team) === null
}

// Whether any pick can still land on the team: a capacity slot, or the
// assist slot while the Syn affordance is on. Gates the add-only pickers.
export function teamHasOpenSlot(grid: Grid, team: Team, synergyOn: boolean): boolean {
  return getAvailableTeamSize(grid, team) > 0 || (synergyOn && synergySlotFree(grid, team))
}

// Hex of the team's on-field phantimal, or null. Phantimals are capped at one per
// team, so this identifies the one to clear before placing a replacement.
export function findTeamPhantimalHex(grid: Grid, team: Team): number | null {
  for (const tile of grid.getAllTiles()) {
    if (tile.team === team && tile.characterId !== undefined && isPhantimalId(tile.characterId)) {
      return tile.hex.getId()
    }
  }
  return null
}

export function canPlaceCharacterOnTile(grid: Grid, hexId: number, team: Team): boolean {
  const tile = grid.getTileById(hexId)
  const state = tile.state
  const availableState = team === Team.ALLY ? State.AVAILABLE_ALLY : State.AVAILABLE_ENEMY
  const occupiedState = team === Team.ALLY ? State.OCCUPIED_ALLY : State.OCCUPIED_ENEMY

  return state === availableState || state === occupiedState
}

export function getAllAvailableTilesForTeam(grid: Grid, team: Team): GridTile[] {
  const availableState = team === Team.ALLY ? State.AVAILABLE_ALLY : State.AVAILABLE_ENEMY
  const occupiedState = team === Team.ALLY ? State.OCCUPIED_ALLY : State.OCCUPIED_ENEMY
  return grid
    .getAllTiles()
    .filter(
      (tile) =>
        (tile.state === availableState || tile.state === occupiedState) && !tileHasCharacter(tile),
    )
}

export function setCharacterOnTile(tile: GridTile, characterId: number, team: Team): void {
  tile.characterId = characterId
  tile.team = team
  tile.state = team === Team.ALLY ? State.OCCUPIED_ALLY : State.OCCUPIED_ENEMY
}

export function clearCharacterFromTile(tile: GridTile): void {
  const currentState = tile.state

  // Emptied, never deleted: JavaScript engines read objects whose fields come
  // and go on a slow path, and every skill update reads tiles throughout.
  tile.characterId = undefined
  tile.team = undefined

  // Only occupied states revert; anything else (blocked, default) is left as is.
  if (currentState === State.OCCUPIED_ALLY) {
    tile.state = State.AVAILABLE_ALLY
  } else if (currentState === State.OCCUPIED_ENEMY) {
    tile.state = State.AVAILABLE_ENEMY
  } else {
    tile.state = currentState
  }
}

// Korin fights in melee from 2 tiles away.
export const isMelee = (unit: { name: string; range: number }): boolean =>
  unit.range === 1 || unit.name === 'korin'
