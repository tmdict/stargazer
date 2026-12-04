import { registerSkill } from '../registry'
import { createEffectsSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { laneBandEdges, laneBandTiles } from '../utils/line'

// At battle start, Estrilda charges down her own lane to the enemy's edge of
// the battlefield. The visual is that lane's two edges.
registerSkill(
  createEffectsSkill({
    id: 'estrilda',
    characterId: 129,
    calculate: ({ grid, hexId }) => ({
      lines: laneBandEdges(grid, hexId, 0, SKILL_COLORS.sky),
      zone: laneBandTiles(grid, hexId, 0),
    }),
  }),
)
