/* Artifact targeting: the units an artifact in a team's slot acts on, drawn as
 * arrows from the slot's host cell. An artifact draws exactly when it has an
 * entry here, so adding its mechanic turns it on.
 *
 * Not a Skill: a Skill is owned by a placed unit and lives with its placement,
 * while an artifact is owned by board-level slot state and has no hex for the
 * lifecycle to track. So each board derives these arrows from the slot and the
 * grid (useGridContext.artifactArrows), the way the closest-target arrows are
 * derived, and they re-evaluate with every placement change.
 */

import { getOpposingTeam } from '../characters/character'
import { artifactHostHex, type Grid } from '../grid'
import type { Hex } from '../hex'
import type { Team } from '../types/team'
import type { SkillManager } from './skill'
import { pickOnBoard, targetable, type PickCheck } from './utils/check'
import { frontmostUnit, frontmostUnits, rearmostUnit } from './utils/distance'
import type { TargetCandidate } from './utils/targeting'

// The units the artifact acts on, on either team, given the team whose slot
// holds it; a null pick is a rule that found no unit.
type ArtifactTargeting = (grid: Grid, team: Team) => (TargetCandidate | null)[]

export interface ArtifactArrow {
  team: Team
  fromHex: Hex
  toHex: Hex
  passedOver: boolean
}

/* Whom an artifact passes over, for those that pick as the battle begins. One
 * that first acts later goes by a board nobody can tell here. */
const ARTIFACT_CHECKS: Readonly<Record<string, PickCheck>> = {
  enlightening: targetable('ally'),
  ironwall: targetable('ally'),
}

// Keyed by artifact name (src/data/artifact, src/data/seasonal/artifact).
// Seasonal ids are reused, so a rule left behind at a cutover matches no
// artifact instead of drawing for the next season's artifact under the same id.
const ARTIFACT_TARGETING = new Map<string, ArtifactTargeting>([
  // Enlightening: buffs the rearmost ally.
  ['enlightening', (grid, team) => [rearmostUnit(grid, team)]],
  // Ironwall: blesses the frontmost ally.
  ['ironwall', (grid, team) => [frontmostUnit(grid, team)]],

  /* Seasonal entries go below under a season comment, deleted (with the
   * season's cases in tests/unit/skills/artifact.test.ts) along with the
   * season's artifact data files. Only base-level targets are drawn, not the
   * extra ones an upgrade adds (Coreforge's level-7 second sigil). */

  // Season 8.
  // Candleflame: a flame follows the frontmost ally from the start of battle.
  ['candleflame', (grid, team) => [frontmostUnit(grid, team)]],
  // Soulshock: stuns the two frontmost enemies.
  ['soulshock', (grid, team) => frontmostUnits(grid, getOpposingTeam(team), 2)],
  // Thundermight: chain lightning at the frontmost and rearmost enemies.
  [
    'thundermight',
    (grid, team) => {
      const enemy = getOpposingTeam(team)
      return [frontmostUnit(grid, enemy), rearmostUnit(grid, enemy)]
    },
  ],
  // Bladesummon: portal swords strike the frontmost enemy.
  ['bladesummon', (grid, team) => [frontmostUnit(grid, getOpposingTeam(team))]],
  // Soulbound: links the frontmost and rearmost allies.
  ['soulbound', (grid, team) => [frontmostUnit(grid, team), rearmostUnit(grid, team)]],
  // Coreforge: a sigil beneath the rearmost ally.
  ['coreforge', (grid, team) => [rearmostUnit(grid, team)]],
])

export function artifactCanDraw(artifactName: string | undefined): boolean {
  return artifactName !== undefined && ARTIFACT_TARGETING.has(artifactName)
}

export function artifactTargetArrows(
  grid: Grid,
  team: Team,
  artifactName: string | undefined,
  skills: SkillManager,
): ArtifactArrow[] {
  const rule = artifactName === undefined ? undefined : ARTIFACT_TARGETING.get(artifactName)
  if (!rule) return []
  const fromHex = artifactHostHex(grid, team)
  // Distinct hexes: a lone unit is both the frontmost and the rearmost pick.
  const pick = (board: Grid) => [
    ...new Set(rule(board, team).flatMap((one) => (one ? [one.hexId] : []))),
  ]
  const check = ARTIFACT_CHECKS[artifactName!]
  const { answer, passedOver } = check
    ? pickOnBoard(
        check,
        { grid, team },
        skills.protectionsOn(grid, check),
        pick,
        (hexIds) => hexIds,
      )
    : { answer: pick(grid), passedOver: [] }
  const arrow = (hexId: number, passed: boolean): ArtifactArrow => ({
    team,
    fromHex,
    toHex: grid.getHexById(hexId),
    passedOver: passed,
  })
  return [
    ...passedOver.map((hexId) => arrow(hexId, true)),
    ...answer.map((hexId) => arrow(hexId, false)),
  ]
}
