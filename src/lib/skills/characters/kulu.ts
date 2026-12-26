import type { MapConfig } from '../../maps'
import { State } from '../../types/state'
import { Team } from '../../types/team'
import { registerSkill } from '../registry'
import type { TilePaint } from '../skill'
import { createEffectsSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'

// Cosmetic "demolition zone": paints the tiles but never changes their state, so
// they stay placeable and pathfinding ignores them. The Opening list, which
// plays the battle's start, takes them as walls (rocksOf).
const ZONE_COLOR = SKILL_COLORS.slate
const BREAKABLE_COLOR = SKILL_COLORS.orchid

const ALLY_AFFECTED = { blocked: [18, 19, 20, 21, 22, 24], breakable: [23] }
const ENEMY_AFFECTED = { blocked: [25, 26, 27, 28, 22, 24], breakable: [23] }

const affected = (team: Team) => (team === Team.ALLY ? ALLY_AFFECTED : ENEMY_AFFECTED)

/** The walls the rocks of a team's Kulu are once the battle starts. */
export const rocksOf = (team: Team): MapConfig['grid'] => [
  { type: State.BLOCKED, hex: affected(team).blocked },
  { type: State.BLOCKED_BREAKABLE, hex: affected(team).breakable },
]

function zoneTiles(team: Team): TilePaint[] {
  const config = affected(team)
  const paint = (hexId: number, color: string): TilePaint[] => [
    { hexId, color },
    { hexId, color, fill: true },
  ]
  return [
    ...config.blocked.flatMap((id) => paint(id, ZONE_COLOR)),
    ...config.breakable.flatMap((id) => paint(id, BREAKABLE_COLOR)),
  ]
}

// Tiles shared by both zones (22/23/24) survive one team's Kulu leaving through
// the paint channels' per-color refcounts.
registerSkill(
  createEffectsSkill({
    id: 'kulu',
    characterId: 80,
    calculate: ({ team }) => ({ tiles: zoneTiles(team) }),
  }),
)
