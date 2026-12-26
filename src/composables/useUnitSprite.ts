import { computed } from 'vue'

import { useGridContext } from '@/composables/useGridContext'
import { inPhantimalBand } from '@/lib/characters/phantimal'
import { PORTRAIT_RADIUS, type UnitStand } from '@/lib/layout'
import type { Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'

/** The size, place and picture of a unit's portrait on its board, for the
 * character layer and what is drawn over it. */
export function useUnitSprite() {
  const ctx = useGridContext()
  const gameData = useGameDataStore()

  const dimensions = computed(() => {
    const scale = ctx.hexScale
    return {
      size: 2 * PORTRAIT_RADIUS * scale,
      offset: PORTRAIT_RADIUS * scale,
      borderWidth: Math.max(2, 3 * scale),
    }
  })

  const spriteStyle = ({ tile, shift }: UnitStand) => {
    const position = ctx.layout.hexToPixel(ctx.grid.getHexById(tile))
    const { size, offset, borderWidth } = dimensions.value

    const style: Record<string, string> = {
      position: 'absolute',
      left: `${position.x - offset + shift * size}px`,
      top: `${position.y - offset}px`,
      width: `${size}px`,
      height: `${size}px`,
      '--character-border-width': `${borderWidth}px`,
    }

    if (ctx.perspective) {
      style.transform = ctx.layout.standingTransform(offset)
      style.transformOrigin = 'center'
    }

    return style
  }

  // A companion a phantimal spawned is drawn as one too, under its owner skill's
  // companion portrait. A hero's skin is looked up by the drawn picture, because
  // a skill's picture has skins of its own.
  const spriteImage = (unitId: number, team: Team | undefined, showSkin: boolean): string => {
    const name = inPhantimalBand(unitId)
      ? undefined
      : team && ctx.getImageModifierForCharacter(unitId, team)
    const drawn = name || gameData.getCharacterNameById(unitId)
    if (!drawn) return ''
    return (showSkin && gameData.getOutfitImage(drawn)) || gameData.getCharacterImage(drawn)
  }

  return { dimensions, spriteStyle, spriteImage }
}
