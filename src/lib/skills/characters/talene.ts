import { registerSkill } from '../registry'
import { createTargetingSkill } from '../utils/builders'
import { targetable } from '../utils/check'
import { SKILL_COLORS } from '../utils/colors'
import { findTarget, TargetingMethod } from '../utils/distance'

// Targets the frontmost ally on the same team.
registerSkill(
  createTargetingSkill({
    id: 'talene',
    characterId: 52,
    color: SKILL_COLORS.crimson,
    arrowType: 'ally',
    check: targetable('ally'),
    calculateTarget: (ctx) =>
      findTarget(ctx, {
        targetTeam: ctx.team,
        excludeSelf: true,
        targetingMethod: TargetingMethod.FRONTMOST,
      }),
  }),
)
