import { getOpposingTeam } from '../../characters/character'
import { registerSkill } from '../registry'
import { createTargetingSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { findRearmostTarget } from '../utils/distance'

// Drowns the rearmost enemy when a battle starts (Abyssal Embrace).
registerSkill(
  createTargetingSkill({
    id: 'nerion',
    characterId: 114,
    color: SKILL_COLORS.green,
    arrowType: 'enemy',
    calculateTarget: (ctx) => findRearmostTarget(ctx, getOpposingTeam(ctx.team)),
  }),
)
