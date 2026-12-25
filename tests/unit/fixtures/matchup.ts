import type { MatchupPanel, MatchupTeam } from '@/lib/import/screens/matchup/types'
import type { WwwShotInput } from '@/lib/pvp/www/wwwImport'
import { heroReading } from './heroReading'
import { createImage } from './image'

// Game g's left team fields heroes 10g+1 to 10g+5 and artifact 200+g, its right
// team heroes 100+10g+1 to 100+10g+5 and artifact 300+g. A cut panel shows its
// bars and artifacts but not its cards; `sure` is its artifacts' reading.
const team = (first: number, artifact: number, cut: boolean, sure: boolean): MatchupTeam => ({
  bar: { x: 0, y: 0, w: 1, h: 1 },
  cards: cut ? null : [1, 2, 3, 4, 5].map((k) => heroReading(first + k)),
  artifact: {
    card: createImage(1, 1),
    candidates: [{ artifactId: artifact, score: 0.9 }],
    margin: 0.2,
    sure,
  },
})
export const game = (g: number, { cut = false, sure = false } = {}): MatchupPanel => ({
  blue: team(10 * g, 200 + g, cut, sure),
  red: team(100 + 10 * g, 300 + g, cut, sure),
})

export const shot = (id: string, panels: MatchupPanel[]): WwwShotInput => ({
  id,
  reading: { panels },
  overrides: {},
  artifacts: {},
})
