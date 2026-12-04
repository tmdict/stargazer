import { registerSkill } from '../registry'
import { createEffectsSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { laneBandEdges, laneBandTiles } from '../utils/line'

// At battle start, illusions of Zandrok charge in a 5-tile-wide wedge along his
// lane: his own lane and the two on either side of it. The visual is the
// band's two boundary lines.
const WEDGE_HALF_WIDTH = 2

registerSkill(
  createEffectsSkill({
    id: 'zandrok',
    characterId: 88,
    calculate: ({ grid, hexId }) => ({
      lines: laneBandEdges(grid, hexId, WEDGE_HALF_WIDTH, SKILL_COLORS.red),
      zone: laneBandTiles(grid, hexId, WEDGE_HALF_WIDTH),
    }),
  }),
)
