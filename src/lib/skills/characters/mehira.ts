import { registerSkill } from '../registry'
import { createEffectsSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { zoneOutline } from '../utils/line'
import { getSymmetricalHexId } from '../utils/symmetry'

// Outlines the tile where Mehira's illusion appears when a battle starts: the
// tile symmetrical to hers, the same mirror Evie and Silvina use, wherever it
// falls and whoever stands on it.
registerSkill(
  createEffectsSkill({
    id: 'mehira',
    characterId: 94,
    calculate: ({ grid, hexId }) => {
      const mirrorId = getSymmetricalHexId(grid, hexId)
      if (mirrorId === undefined) return { lines: [], zone: [] }
      return {
        lines: zoneOutline([grid.getHexById(mirrorId)], SKILL_COLORS.orchid),
        zone: [mirrorId],
      }
    },
  }),
)
