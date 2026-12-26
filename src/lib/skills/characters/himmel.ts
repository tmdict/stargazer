import { registerSkill } from '../registry'
import type { SkillContext } from '../skill'
import { createEffectsSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { rowScan, ScanDirection } from '../utils/ring'

// Which unit of each class he takes when several stand beside him. The Tank is
// looked for from the front of the team, the other two from its back, and the
// order inside a row turns round with it.
const FROM_THE_BACK = {
  rowDirection: ScanDirection.REARMOST,
  withinRowDirection: ScanDirection.FRONTMOST,
}
const FROM_THE_FRONT = {
  rowDirection: ScanDirection.FRONTMOST,
  withinRowDirection: ScanDirection.REARMOST,
}

// Each class name is also its badge icon.
const REQUIRED_CLASSES = [
  { className: 'tank', order: FROM_THE_FRONT },
  { className: 'mage', order: FROM_THE_BACK },
  { className: 'support', order: FROM_THE_BACK },
] as const

interface PartyMember {
  hexId: number
  className: (typeof REQUIRED_CLASSES)[number]['className']
}

// The party forms only when every class is present on the six tiles round him.
// Companions and phantimals count toward the trio: classOf gives a summon its
// owner's class, a hero's or a phantimal's.
function party(ctx: SkillContext): PartyMember[] {
  const members: PartyMember[] = []
  for (const { className, order } of REQUIRED_CLASSES) {
    const target = rowScan(ctx, {
      team: ctx.team,
      ...order,
      maxDistance: 1,
      filter: (characterId) => ctx.lookups.classOf(characterId) === className,
    })
    if (!target?.targetHexId) return []
    members.push({ hexId: target.targetHexId, className })
  }
  return members
}

registerSkill(
  createEffectsSkill({
    id: 'himmel',
    characterId: 112,
    calculate: (ctx) => {
      const members = party(ctx)
      return {
        badges: members.map(({ hexId, className }) => ({
          hexId,
          icon: className,
          color: SKILL_COLORS.blue,
        })),
      }
    },
  }),
)
