import type { ArtifactType } from './artifact'
import type { CharacterType } from './character'
import type { HonorDuelItem } from './honorDuel'
import type { PhantimalType } from './phantimal'
import type { CharmData, TagPick } from './skill'

/** What the details popup opens on. */
export type InspectTarget =
  // `chips` opens the skill page with those chips on (a hero list's tag filter,
  // the Mechanics guide's picks).
  | { kind: 'hero'; slug: string; chips?: readonly TagPick[] }
  | { kind: 'phantimal'; phantimal: PhantimalType }
  | { kind: 'creature'; creature: CharacterType }
  | { kind: 'artifact'; artifact: ArtifactType }
  | { kind: 'honorDuel'; item: HonorDuelItem }
  | { kind: 'charm'; charm: CharmData }
  | { kind: 'charm-type'; type: string }
