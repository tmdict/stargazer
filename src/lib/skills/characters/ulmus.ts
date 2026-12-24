import { registerSkill } from '../registry'
import { createTargetingSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { findUnitBehind } from '../utils/targeting'

// Ulmus's level 2 awakening shares his shield with the same-team unit directly
// behind him, the tile Thador and Gunnar look at.
registerSkill(
  createTargetingSkill({
    id: 'ulmus',
    characterId: 51,
    color: SKILL_COLORS.green,
    arrowType: 'ally',
    calculateTarget: findUnitBehind,
  }),
)
