import { getOpposingTeam } from '../../characters/character'
import { registerSkill } from '../registry'
import type { SkillContext, SkillTargetInfo } from '../skill'
import { createTargetingSkill } from '../utils/builders'
import { CANNOT_BE_PICKED } from '../utils/check'
import { SKILL_COLORS } from '../utils/colors'
import { getCandidates } from '../utils/targeting'

// When a battle starts, Lorsan links the enemy nearest to him with the farthest
// one. Of enemies equally far the first in their team's order is taken, the
// frontmost, for either end. When all of them are equally far, that one is an end
// already and the last in the order is the other. A single enemy leaves nobody to
// link.
function calculateTarget({ grid, team, hexId }: SkillContext): SkillTargetInfo | null {
  const from = grid.getHexById(hexId)
  const opposing = getOpposingTeam(team)
  const enemies = getCandidates(grid, opposing)
    .sort((a, b) => a.order - b.order)
    .map(({ hexId }) => ({ hexId, tiles: from.distance(grid.getHexById(hexId)) }))
  const last = enemies.at(-1)
  if (enemies.length < 2 || !last) return null

  const farthest = enemies.reduce((best, unit) => (unit.tiles > best.tiles ? unit : best))
  const nearest = enemies.reduce((best, unit) => (unit.tiles < best.tiles ? unit : best))
  const ends = [nearest === farthest ? last : nearest, farthest]

  return {
    targetHexId: null,
    targetCharacterId: null,
    metadata: {
      arrows: ends.map((unit) => ({
        fromHexId: hexId,
        toHexId: unit.hexId,
        type: 'enemy' as const,
      })),
    },
  }
}

registerSkill(
  createTargetingSkill({
    id: 'lorsan',
    characterId: 67,
    color: SKILL_COLORS.sky,
    check: { side: 'enemy', passesOver: CANNOT_BE_PICKED },
    calculateTarget,
  }),
)
