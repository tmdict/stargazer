import { registerSkill } from '../registry'
import { createTargetingSkill } from '../utils/builders'
import { CANNOT_BE_PICKED } from '../utils/check'
import { SKILL_COLORS } from '../utils/colors'
import { mirrorThenSpiralTarget } from '../utils/ring'

registerSkill(
  createTargetingSkill({
    id: 'nara',
    characterId: 58,
    color: SKILL_COLORS.green,
    arrowType: 'enemy',
    check: {
      side: 'enemy',
      passesOver: [...CANNOT_BE_PICKED, 'unaffected'],
      elseAnyone: true,
    },
    calculateTarget: mirrorThenSpiralTarget,
  }),
)
