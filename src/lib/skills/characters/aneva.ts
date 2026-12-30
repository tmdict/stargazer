import { getOpposingTeam } from '../../characters/character'
import { registerSkill } from '../registry'
import type { SkillContext, SkillTargetInfo } from '../skill'
import { createTargetingSkill } from '../utils/builders'
import { targetable } from '../utils/check'
import { SKILL_COLORS } from '../utils/colors'
import { mirrorHex } from '../utils/symmetry'
import { getCandidates } from '../utils/targeting'

// When a battle starts, Aneva's guillotine and her first Rending Hook go to
// the enemy unit closest to her mirrored position. Of units equally close the
// last in their team's order wins, the rearmost, where Silvina's spiral settles
// the same tie by direction.
function calculateTarget({ grid, team, hexId }: SkillContext): SkillTargetInfo | null {
  const mirror = mirrorHex(grid.getHexById(hexId))
  const opposing = getOpposingTeam(team)
  const units = getCandidates(grid, opposing)
  if (!units.length) return null

  const distance = (candidateHexId: number) => mirror.distance(grid.getHexById(candidateHexId))
  const [target] = [...units].sort(
    (a, b) => distance(a.hexId) - distance(b.hexId) || b.order - a.order,
  )
  return {
    targetHexId: target!.hexId,
    targetCharacterId: target!.characterId,
  }
}

registerSkill(
  createTargetingSkill({
    id: 'aneva',
    characterId: 133,
    color: SKILL_COLORS.purple,
    arrowType: 'enemy',
    check: targetable('enemy'),
    calculateTarget,
  }),
)
