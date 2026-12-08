/* What a strike goal reads (PlacementData's strikes): from each tile a unit
 * can stand on, how often its skill lands on a strong enemy hero, over the
 * formations the data file records on the map, each standing as the enemy,
 * half a turn round the board from its own tiles. */

import { clearCharacterFromTile, setCharacterOnTile } from '@/lib/characters/character'
import { toPhantimalId } from '@/lib/characters/phantimal'
import { performPlace } from '@/lib/characters/place'
import { performRemove } from '@/lib/characters/remove'
import { Grid, rotatedHexId } from '@/lib/grid'
import { configTiles, presetLayout } from '@/lib/maps'
import { expandList } from '@/lib/placement/lists'
import { PLACEMENT_LOOKUPS } from '@/lib/placement/lookups'
import { ruleUnit, skillReach } from '@/lib/placement/reach'
import type { PlacementData, StrikeShares } from '@/lib/placement/types'
import { SkillManager } from '@/lib/skills/skill'
import { FULL_GRID } from '@/lib/types/grid'
import { Team } from '@/lib/types/team'
import type { SlPlacement, SlUnit } from '../data/types'

// What the measure reads of the data file.
interface RecordedMap {
  key: string
  teams: readonly { placements: readonly Pick<SlPlacement, 'c' | 's'>[] }[]
}
interface Recorded {
  maps: readonly RecordedMap[]
  placement: Pick<PlacementData, 'lists'>
}

function measure(
  map: RecordedMap,
  unit: number,
  strong: ReadonlySet<number>,
): ReadonlyMap<number, number> | undefined {
  const layout = presetLayout(map.key)
  if (!layout) return undefined
  const grid = new Grid(FULL_GRID, layout.config)
  const manager = new SkillManager(PLACEMENT_LOOKUPS)
  const enemyTiles = configTiles(layout.config, Team.ENEMY)
  const hits = new Map([...configTiles(layout.config, Team.ALLY)].map((hexId) => [hexId, 0]))
  let formations = 0
  for (const { placements } of map.teams) {
    for (const { c, s } of placements) {
      const units = [...c, ...s.map(([tile, local]): SlUnit => [tile, toPhantimalId(local)])]
      const stood = units.flatMap(([tile, id]) => {
        const across = rotatedHexId(grid, tile)
        if (across === undefined || !enemyTiles.has(across)) return []
        setCharacterOnTile(grid.getTileById(across), id, Team.ENEMY)
        return [across]
      })
      if (!stood.length) continue
      formations++
      for (const hexId of hits.keys()) {
        if (!performPlace(grid, hexId, unit, Team.ALLY)) continue
        manager.activateCharacterSkill(unit, hexId, Team.ALLY, grid)
        const { landed } = skillReach(manager, unit, Team.ALLY)
        manager.deactivateCharacterSkill(unit, hexId, Team.ALLY, grid)
        performRemove(grid, hexId)
        const struck = landed.some((at) => {
          const { characterId, team } = grid.getTileById(at)
          return (
            team === Team.ENEMY && characterId !== undefined && strong.has(ruleUnit(characterId))
          )
        })
        if (struck) hits.set(hexId, hits.get(hexId)! + 1)
      }
      for (const hexId of stood) clearCharacterFromTile(grid.getTileById(hexId))
    }
  }
  if (!formations) return undefined
  return new Map([...hits].map(([hexId, count]) => [hexId, count / formations]))
}

// Kept by the file's map, then by the unit and the list's heroes above its line.
const kept = new WeakMap<RecordedMap, Map<string, ReadonlyMap<number, number> | undefined>>()

export const strikesOf =
  (data: Recorded): StrikeShares =>
  (key, unit, list) => {
    const map = data.maps.find((entry) => entry.key === key)
    // Read before the kept shares, so whoever notes what a placement reads
    // (fitTable.ts) sees the list each time.
    const strong = expandList(data.placement.lists, list, PLACEMENT_LOOKUPS)?.ranked
    if (!map || !strong) return undefined
    const shares = kept.get(map) ?? new Map<string, ReadonlyMap<number, number> | undefined>()
    kept.set(map, shares)
    const id = `${unit}|${strong.join()}`
    if (!shares.has(id)) shares.set(id, measure(map, unit, new Set(strong)))
    return shares.get(id)
  }
