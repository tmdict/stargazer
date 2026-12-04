import { getOpposingTeam } from '../../characters/character'
import { Team } from '../../types/team'
import { registerSkill } from '../registry'
import type { SkillContext, SkillTargetInfo } from '../skill'
import { createTargetingSkill, withEffects } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { rearmostCandidate } from '../utils/distance'
import { laneBandTiles } from '../utils/line'
import { getCandidates } from '../utils/targeting'

// After a battle starts, Thane duels the rearmost enemy unit in his own lane,
// then in the lane to his left, then in the lane to his right. A lane's s
// rises to the left of a unit facing the enemy's side, and the enemy team
// faces the other way.
function calculateTarget({ grid, team, hexId }: SkillContext): SkillTargetInfo | null {
  const s = grid.getHexById(hexId).s
  const left = team === Team.ALLY ? 1 : -1
  const opposing = getOpposingTeam(team)
  const units = getCandidates(grid, opposing)
  const inLane = (lane: number) => units.filter((c) => grid.getHexById(c.hexId).s === lane)
  const duels = [s, s + left, s - left].flatMap(
    (lane) => rearmostCandidate(inLane(lane), opposing)?.hexId ?? [],
  )
  if (!duels.length) return null
  return {
    targetHexId: null,
    targetCharacterId: null,
    metadata: {
      arrows: duels.map((toHexId) => ({ fromHexId: hexId, toHexId, type: 'enemy' as const })),
    },
  }
}

// The three lanes are the skill's zone, which nothing draws.
registerSkill(
  withEffects(
    createTargetingSkill({
      id: 'thane',
      characterId: 132,
      color: SKILL_COLORS.amber,
      calculateTarget,
    }),
    ({ grid, hexId }) => ({ zone: laneBandTiles(grid, hexId, 1) }),
  ),
)
