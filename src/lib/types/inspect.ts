import type { ArtifactType } from './artifact'
import type { CharacterType } from './character'
import type { HonorDuelItem } from './honorDuel'
import type { PhantimalType } from './phantimal'
import type { CharmData, SlotKey, TagPick } from './skill'

/** The skill a popup opens on, and its levels to mark. */
export interface LinkedSkill {
  slot: SlotKey
  levels: readonly number[]
}

/** What the details popup opens on. */
export type InspectTarget =
  // `chips` opens the popup with those chips on (the Mechanics guide's picks).
  // `linked` marks levels of one skill and scrolls to it.
  | { kind: 'hero'; slug: string; chips?: readonly TagPick[]; linked?: LinkedSkill }
  | { kind: 'phantimal'; phantimal: PhantimalType; chips?: readonly TagPick[] }
  | { kind: 'creature'; creature: CharacterType; chips?: readonly TagPick[] }
  | { kind: 'artifact'; artifact: ArtifactType; chips?: readonly TagPick[] }
  | { kind: 'honorDuel'; item: HonorDuelItem; chips?: readonly TagPick[] }
  | { kind: 'charm'; charm: CharmData }
  | { kind: 'charm-type'; type: string }
