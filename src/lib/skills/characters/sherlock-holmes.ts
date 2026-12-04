import { registerSkill } from '../registry'
import { createEffectsSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { mirrorArea } from '../utils/symmetry'

// The area his projection fights in before battle, which stays his Crime Scene:
// the tiles within one tile of his mirrored position, as Evie's scan.
registerSkill(
  createEffectsSkill({
    id: 'sherlock-holmes',
    characterId: 134,
    calculate: (ctx) => mirrorArea(ctx, SKILL_COLORS.amber),
  }),
)
