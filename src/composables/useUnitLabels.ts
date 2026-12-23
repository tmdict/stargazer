/* How a unit is named and pictured by its id: a hero by its localised
 * name, a hero's companion by its owner's name, marked, and a phantimal and the
 * companion it brings by their own art (Wedge of Power). */

import { isCompanionId, toBaseHeroId } from '@/lib/characters/character'
import { inPhantimalBand } from '@/lib/characters/phantimal'
import { teamLabelKey, type Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { characterDisplayName, phantimalDisplayName } from '@/utils/nameFormatting'

export function useUnitLabels(): {
  heroName: (characterId: number | null) => string
  heroImage: (characterId: number | null) => string
  unitName: (unitId: number | null) => string
  unitImage: (unitId: number | null) => string
  // A place on a board as a screen reader names it: what stands there, the
  // tile's number, where it has one, and its side.
  placeLabel: (place: { name?: string; tile?: number; team: Team }) => string
} {
  const gameData = useGameDataStore()
  const i18n = useI18nStore()

  const heroName = (characterId: number | null): string => {
    if (characterId === null) return i18n.t('app.import-none')
    const hero = gameData.getCharacterById(toBaseHeroId(characterId))
    return hero ? characterDisplayName(i18n.t, hero) : String(characterId)
  }

  const heroImage = (characterId: number | null): string => {
    const slug = characterId === null ? undefined : gameData.getCharacterNameById(characterId)
    return slug ? gameData.getCharacterImage(slug) : ''
  }

  const unitName = (unitId: number | null): string => {
    if (unitId === null) return i18n.t('app.import-none')
    if (inPhantimalBand(unitId)) {
      const slug = gameData.getPhantimalUnitSlug(unitId)
      return slug ? phantimalDisplayName(i18n.currentLocale, slug) : i18n.t('app.retired')
    }
    const name = heroName(toBaseHeroId(unitId))
    return isCompanionId(unitId) ? i18n.t('app.import-companion', { name }) : name
  }

  const unitImage = (unitId: number | null): string => {
    const name = unitId === null ? undefined : gameData.getCharacterImageNameById(unitId)
    return name ? gameData.getCharacterImage(name) : ''
  }

  const placeLabel = ({ name, tile, team }: { name?: string; tile?: number; team: Team }): string =>
    [name, tile && i18n.t('app.import-tile', { tile }), i18n.t(teamLabelKey(team))]
      .filter(Boolean)
      .join(', ')

  return { heroName, heroImage, unitName, unitImage, placeLabel }
}
