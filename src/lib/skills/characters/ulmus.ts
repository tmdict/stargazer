import { registerSkill } from '../registry'
import { createTileHighlightSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { findUnitBehind } from '../utils/targeting'

// Highlights the same-team unit directly behind Ulmus (the ally his level 2
// awakening shares his shield with): the adjacent back tile, lowest hex ID for
// allies and highest for enemies.
registerSkill(
  createTileHighlightSkill({
    id: 'ulmus',
    characterId: 51,
    tileColor: SKILL_COLORS.green,
    calculateTarget: findUnitBehind,
  }),
)
