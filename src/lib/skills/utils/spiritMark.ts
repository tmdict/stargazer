/**
 * Spirit Mark: a phantimal marks the unit on its priority-behind (or
 * priority-front) tile, the same adjacent-tile priority Daimon uses, and a
 * companion it spawned can carry a mark measured from its own tile. The mark
 * is a crown badge at the top of the marked unit's portrait, as the game shows
 * it. A mark shows only while the phantimal's data file sets
 * `"targeting": true`.
 *
 * Marks go out one at a time, the phantimal's first and then its companions',
 * each to the first unit in its chain that can take one: a hero or a hero's
 * companion, never a phantimal or a phantimal's companion. A unit holds one
 * mark, so a marked unit is passed over by the marks after it. Marked units
 * are told apart by tile: a placeholder's copies share one unit id.
 *
 * A team fields one phantimal, so one spiritMarkBadges call gives out all of a
 * team's marks. The registry holds one skill per id, so a phantimal that already
 * has a skill (a companion) can't also take createSpiritMarkSkill. It draws its
 * marks with spiritMarkBadges inside whenSeasonalTargeting, in a withEffects over
 * that skill.
 */
import { findCharacterHex } from '../../characters/character'
import { getCompanions } from '../../characters/companion'
import { inPhantimalBand, toPhantimalId } from '../../characters/phantimal'
import type { Skill, SkillBadge, SkillContext } from '../skill'
import { createEffectsSkill } from './builders'
import { SKILL_COLORS } from './colors'
import { findAdjacentPriorityTarget, type TargetDirection } from './targeting'

const SPIRIT_MARK_INK = '#4a3200'

export function spiritMarkBadges(
  ctx: SkillContext,
  direction: TargetDirection,
  companionDirection: TargetDirection = direction,
): SkillBadge[] {
  const marked = new Set<number>()
  const mark = (from: SkillContext, chain: TargetDirection): SkillBadge[] => {
    const info = findAdjacentPriorityTarget(
      from,
      chain,
      (unitId, hexId) => !inPhantimalBand(unitId) && !marked.has(hexId),
    )
    if (!info?.targetHexId || info.targetCharacterId === null) return []
    marked.add(info.targetHexId)
    return [
      {
        hexId: info.targetHexId,
        icon: 'crown',
        color: SKILL_COLORS.gold,
        ink: SPIRIT_MARK_INK,
        spot: 'top',
        source: from.characterId,
      },
    ]
  }
  const badges = mark(ctx, direction)
  for (const companionId of getCompanions(ctx.grid, ctx.characterId, ctx.team)) {
    const hexId = findCharacterHex(ctx.grid, companionId, ctx.team)
    if (hexId !== null) {
      badges.push(...mark({ ...ctx, hexId, characterId: companionId }, companionDirection))
    }
  }
  return badges
}

export const whenSeasonalTargeting =
  (calculate: (ctx: SkillContext) => SkillBadge[]) =>
  (ctx: SkillContext): SkillBadge[] =>
    ctx.lookups.seasonalTargeting(ctx.characterId) ? calculate(ctx) : []

export function createSpiritMarkSkill(
  localId: number,
  name: string,
  direction: TargetDirection,
): Skill {
  const mark = whenSeasonalTargeting((ctx) => spiritMarkBadges(ctx, direction))
  return createEffectsSkill({
    id: `phantimal-${name}`,
    characterId: toPhantimalId(localId),
    calculate: (ctx) => ({ badges: mark(ctx) }),
  })
}
