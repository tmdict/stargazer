/* The example set on the guide index's card for the PvP team generator: the
 * set the generator page gives a visitor who owns every hero at the top
 * levels, in the mode below on its default maps. It is worked out from the
 * PvP data file once per build (scripts/packModule.ts), so the index loads
 * neither the file nor the generator. */

import { loadCharacters } from '@/lib/dataLoader'
import { decodeSlData } from '@/lib/pvp/data/codec'
import { readSlFile } from '@/lib/pvp/model/reader'
import { artifactSurvives } from '@/lib/seasonal'
import { DEFAULT_VARIANT, variantMaps, type TeamModeKey } from '@/lib/teams/modes'
import { chooseSlSet } from './chooser'
import { boardDraws, shownFormation } from './formation'
import { rosterPicks } from './picks'
import { slBoards } from './setType'
import { slTeamData } from './team'
import type { SlChoiceTeam } from './types'

// As many maps as the card has room for.
const MODE: TeamModeKey = '3v3'

export interface SlExample {
  // The set as a saved team's code, each board in the formation the generator
  // page draws first.
  data: string
  // One per board, in board order.
  teams: Pick<SlChoiceTeam, 'core' | 'flex' | 'pairs'>[]
}

export async function slExample(bytes: Uint8Array<ArrayBuffer>): Promise<SlExample | null> {
  const data = await decodeSlData(bytes)
  const picks = rosterPicks(
    loadCharacters().filter((c) => !c.placeholder),
    null,
  )
  const boards = slBoards(data, variantMaps(MODE, DEFAULT_VARIANT))
  const set = chooseSlSet(
    data,
    readSlFile(data),
    picks,
    (id) => artifactSurvives(data.season, id),
    boards,
  )
  if (!set) return null
  const formations = boardDraws(data, set, boards).map((draw) => shownFormation(draw))
  return {
    data: slTeamData(data, set, picks, boards, formations),
    teams: set.teams.map(({ core, flex, pairs }) => ({ core, flex, pairs })),
  }
}
