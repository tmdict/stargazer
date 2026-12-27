import { getOpposingTeam } from '../../characters/character'
import { Team } from '../../types/team'
import { registerSkill } from '../registry'
import type { SkillContext, SkillTargetInfo } from '../skill'
import { createTargetingSkill } from '../utils/builders'
import { CANNOT_BE_PICKED } from '../utils/check'
import { SKILL_COLORS } from '../utils/colors'
import { getCandidates } from '../utils/targeting'

// When a battle starts, Lorsan links the enemy nearest to him with the farthest
// one. Of enemies equally far the frontmost is taken, for either end. When all
// of them are equally far, that one is an end already and the rearmost is the
// other. A single enemy leaves nobody to link.
function calculateTarget({ grid, team, hexId }: SkillContext): SkillTargetInfo | null {
  const from = grid.getHexById(hexId)
  const opposing = getOpposingTeam(team)
  const enemies = getCandidates(grid, opposing)
    .map((unit) => ({ hexId: unit.hexId, tiles: from.distance(grid.getHexById(unit.hexId)) }))
    .sort((a, b) => (opposing === Team.ALLY ? b.hexId - a.hexId : a.hexId - b.hexId))
  const rearmost = enemies.at(-1)
  if (enemies.length < 2 || !rearmost) return null

  const farthest = enemies.reduce((best, unit) => (unit.tiles > best.tiles ? unit : best))
  const nearest = enemies.reduce((best, unit) => (unit.tiles < best.tiles ? unit : best))
  const ends = [nearest === farthest ? rearmost : nearest, farthest]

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
