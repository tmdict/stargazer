import { registerSkill } from '../registry'
import { createTargetingSkill, withEffects } from '../utils/builders'
import { targetable } from '../utils/check'
import { SKILL_COLORS } from '../utils/colors'
import { findTarget, TargetingMethod } from '../utils/distance'
import { mirrorArea } from '../utils/symmetry'

const TILE_COLOR = SKILL_COLORS.blue

// Targets the rearmost ally on the same team (the ally the quill follows when the
// battle starts), and marks the tiles around her mirror tile.
registerSkill(
  withEffects(
    createTargetingSkill({
      id: 'evie',
      characterId: 113,
      color: TILE_COLOR,
      arrowType: 'ally',
      check: targetable('ally'),
      calculateTarget: (ctx) =>
        findTarget(ctx, {
          targetTeam: ctx.team,
          excludeSelf: true,
          targetingMethod: TargetingMethod.REARMOST,
        }),
    }),
    (ctx) => mirrorArea(ctx, TILE_COLOR),
  ),
)
