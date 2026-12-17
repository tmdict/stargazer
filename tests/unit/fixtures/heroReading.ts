import type { HeroReading } from '@/lib/import/card/types'
import { createImage } from './image'

// A hero card as the import reads it, on a one-pixel card: sure of
// `characterId` unless told otherwise. A test spreads over it the parts it is
// about.
export const heroReading = (
  characterId: number | null,
  { sure = true, score = 0.9, paragon = 0, refinement = 0 } = {},
): HeroReading => ({
  candidates: characterId === null ? [] : [{ characterId, score, learned: false, costume: false }],
  recognised: characterId !== null,
  margin: 0.2,
  sure,
  box: { x: 0, y: 0, w: 1, h: 1 },
  card: createImage(1, 1),
  descriptor: new Float32Array(1),
  paragon: { level: paragon, score: 0.8, runnerUp: 0.5, sure: true },
  refinement: { level: refinement, full: true, family: 'white', sure: true },
})
