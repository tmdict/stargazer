import { isCompanionId } from '../../characters/character'
import { isPhantimalId } from '../../characters/phantimal'
import { registerSkill } from '../registry'
import { createTargetingSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { rowScan, ScanDirection } from '../utils/ring'

// Targets the nearest ally scanning outward from adjacent tiles, prioritizing
// characters in the back. Cannot target phantimals, clones or summoned units.
registerSkill(
  createTargetingSkill({
    id: 'galahad',
    characterId: 99,
    color: SKILL_COLORS.red,
    arrowType: 'ally',
    calculateTarget: (ctx) =>
      rowScan(ctx, {
        team: ctx.team,
        rowDirection: ScanDirection.REARMOST,
        filter: (id) => !isPhantimalId(id) && !isCompanionId(id),
      }),
  }),
)
