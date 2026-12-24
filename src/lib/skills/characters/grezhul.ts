import { registerSkill } from '../registry'
import { createTargetingSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { rowScan, ScanDirection } from '../utils/ring'

// When a battle starts, Grezhul's awakening grants a Dread Shield to the
// frontmost melee ally on the tiles around him.
registerSkill(
  createTargetingSkill({
    id: 'grezhul',
    characterId: 136,
    color: SKILL_COLORS.steel,
    arrowType: 'ally',
    calculateTarget: (ctx) =>
      rowScan(ctx, {
        team: ctx.team,
        rowDirection: ScanDirection.FRONTMOST,
        maxDistance: 1,
        filter: ctx.lookups.isMelee,
      }),
  }),
)
