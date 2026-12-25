import { registerSkill } from '../registry'
import { createTileHighlightSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { rowScan, ScanDirection } from '../utils/ring'

// Highlights the frontmost melee ally on the tiles around Grezhul (the ally his
// awakening grants a Dread Shield when a battle starts).
registerSkill(
  createTileHighlightSkill({
    id: 'grezhul',
    characterId: 136,
    tileColor: SKILL_COLORS.teal,
    calculateTarget: (ctx) =>
      rowScan(ctx, {
        team: ctx.team,
        rowDirection: ScanDirection.FRONTMOST,
        maxDistance: 1,
        filter: ctx.lookups.isMelee,
      }),
  }),
)
