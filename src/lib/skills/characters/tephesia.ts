import { registerSkill } from '../registry'
import { createTileHighlightSkill } from '../utils/builders'
import { SKILL_COLORS } from '../utils/colors'
import { findUnitInFront } from '../utils/targeting'

// Highlights the same-team unit directly in front of Tephesia (the ally her
// ultimate turns into her thrall when a battle starts): the adjacent front
// tile, the same one Shadewing drains.
registerSkill(
  createTileHighlightSkill({
    id: 'tephesia',
    characterId: 135,
    tileColor: SKILL_COLORS.crimson,
    calculateTarget: findUnitInFront,
  }),
)
