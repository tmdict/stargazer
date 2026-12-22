/* What the team import says about one screenshot, on its card and on its tab
 * in the review. */

import { unreadStatus, type ShotStatusView } from '@/components/import/shotStatus'
import { shotMapIndex, type ImportShot } from '@/composables/useTeamImport'
import { isFormationReading } from '@/lib/import/screens/formation/types'
import { teamLabelKey, type Team } from '@/lib/types/team'

export interface TeamShotStatus extends ShotStatusView {
  // How many things the review still asks, when that is all that is left.
  count?: number
}

export interface TeamShotContext {
  shots: readonly ImportShot[]
  mapCount: number
  reviewCount: (shot: ImportShot) => number
  placeCount: (shot: ImportShot) => number
  noResult: (shot: ImportShot) => boolean
  t: (key: string, vars?: Record<string, string | number>) => string
}

// The team a formation shot shows.
export const shownTeam = (shot: ImportShot): Team | null =>
  shot.reading && isFormationReading(shot.reading) ? shot.reading.side : null

// Whether another shot of its kind fills the same place. Formation shots of
// the two teams share a map, so only the same team twice clashes.
export const clashes = (
  shot: ImportShot,
  shots: readonly ImportShot[],
  mapCount: number,
): boolean => {
  const mapIndex = shotMapIndex(shot, mapCount)
  return (
    mapIndex !== null &&
    shots.some(
      (s) =>
        s !== shot &&
        s.kind === shot.kind &&
        shotMapIndex(s, mapCount) === mapIndex &&
        shownTeam(s) === shownTeam(shot),
    )
  )
}

const clashText = (shot: ImportShot, map: number, t: TeamShotContext['t']): string => {
  if (shot.kind === 'replay') return t('app.import-duplicate-replay', { map })
  const team = shownTeam(shot)
  return team === null
    ? t('app.import-duplicate-map', { map })
    : t('app.import-duplicate-formation', { side: t(teamLabelKey(team)), map })
}

export const teamShotStatus = (
  shot: ImportShot,
  { shots, mapCount, reviewCount, placeCount, noResult, t }: TeamShotContext,
): TeamShotStatus => {
  const unread = unreadStatus(shot, t)
  if (unread) return unread
  const reading = shot.reading
  if (reading?.warnings.some((w) => w.kind === 'no-board'))
    return { text: t('app.import-no-board'), tone: 'error' }
  if (reading?.warnings.some((w) => w.kind === 'no-arena'))
    return { text: t('app.import-no-arena'), tone: 'error' }
  // A formation shot without cards still places its units.
  if (shot.kind !== 'formation' && reading?.warnings.some((w) => w.kind === 'no-panel'))
    return { text: t('app.import-no-panel'), tone: 'error' }
  // A frame's strip counts the maps of the match it was taken from, which
  // may be imported one map at a time.
  const found = shot.kind === 'replay' ? null : (reading?.mapCount ?? null)
  if (found !== null && found !== mapCount)
    return { text: t('app.import-mode-mismatch', { count: found }), tone: 'error' }
  const mapIndex = shotMapIndex(shot, mapCount)
  if (mapIndex === null) return { text: t('app.import-choose-map'), tone: 'warn' }
  if (clashes(shot, shots, mapCount))
    return { text: clashText(shot, mapIndex + 1, t), tone: 'error' }
  if (noResult(shot)) return { text: t('app.import-no-result'), tone: 'warn' }
  const review = reviewCount(shot)
  if (review)
    return { text: t('app.import-to-review', { count: review }), tone: 'warn', count: review }
  // Shown once nothing is left to review, since a correction can change which
  // units are missing.
  const place = placeCount(shot)
  if (place) return { text: t('app.import-to-place', { count: place }), tone: 'warn', count: place }
  return { text: t('app.import-ready'), tone: 'done' }
}
