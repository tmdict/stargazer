/* Hero identity: the face inside a frame against descriptors of every
 * portrait. The in-game card is a head crop of the same painting the app
 * bundles, at a zoom that varies slightly per hero, so each portrait
 * contributes a grid of crop windows and the best window wins. Ranking runs
 * at the centre alignment against the whole table, then re-scores each
 * hero's best row at the other offsets, and runs a finer window grid only for
 * the leading portraits, which keeps a screenshot to about a second. A hero
 * may bring several portraits (its bundled art plus costume references), each
 * with its own window grid, and its best window from any of them counts.
 * Descriptors learned from corrections join the table as extra rows. A descriptor is
 * always of the whole face, and a screen that draws over part of it ranks on the rest
 * (withClearFace), so learned faces keep one format for every screen. */

import { cropResize, dot, flatten, normalizedVector, PORTRAIT_BACKGROUND } from '../core/image'
import type { Rect, RgbaImage } from '../core/types'
import type {
  ClearFace,
  CoveredFace,
  CropWindow,
  HeroCandidate,
  HeroIdentity,
  HeroTable,
  LearnedIcon,
  PortraitRef,
} from './types'

// Worker-resident portrait size: half of the 180 × 248 art, which loses
// nothing at descriptor resolution and keeps the table at a few megabytes.
// Costume references keep full size: their card windows are small, and a
// window narrower than the descriptor would be upscaled into a smooth patch
// that correlates with any face.
const PORTRAIT_SIZE = { width: 90, height: 124 } as const
const COSTUME_SCALE = 2
export const DESCRIPTOR_SIZE = { width: 32, height: 24 } as const
const CHANNELS = 3
export const DESCRIPTOR_LENGTH = DESCRIPTOR_SIZE.width * DESCRIPTOR_SIZE.height * CHANNELS
// A face crop's height over its width, the descriptor's shape.
export const FACE_ASPECT = DESCRIPTOR_SIZE.height / DESCRIPTOR_SIZE.width

// Crop window grids over the half-size portrait. The bundled art frames every
// hero alike, so its grid is tight; a costume reference is captured from the
// game's skin card, where the face sits smaller and higher, so it also carries
// a grid over that range.
const ART_WINDOWS = { w: [44, 52, 60, 68], xc: [42, 48, 54], yt: [18, 24, 30, 36, 42] } as const
const CARD_WINDOWS = { w: [30, 36, 42], xc: [39, 45, 51], yt: [12, 18, 24, 30] } as const
const REFINE = { w: [-4, -2, 0, 2, 4], xc: [-3, -1, 0, 1, 3], yt: [-4, -2, 0, 2, 4] } as const

const expandGrid = (grid: {
  w: readonly number[]
  xc: readonly number[]
  yt: readonly number[]
}): CropWindow[] =>
  grid.w.flatMap((w) => grid.xc.flatMap((xc) => grid.yt.map((yt) => ({ w, xc, yt }))))

const scaleGrid = (grid: readonly CropWindow[], scale: number): CropWindow[] =>
  grid.map(({ w, xc, yt }) => ({ w: w * scale, xc: xc * scale, yt: yt * scale }))

const ART_GRID = expandGrid(ART_WINDOWS)
const COSTUME_GRID = scaleGrid([...ART_GRID, ...expandGrid(CARD_WINDOWS)], COSTUME_SCALE)

const REFINE_KEEP = 15
const CANDIDATES = 5

// Descriptor components are unit-norm vectors of ~1300 entries, so they
// rarely exceed ±0.3; Int8 at this scale keeps the correlation to two decimals.
const QUANT_SCALE = 400

const quantize = (v: Float32Array): Int8Array => {
  const out = new Int8Array(v.length)
  for (let i = 0; i < v.length; i++)
    out[i] = Math.max(-127, Math.min(127, Math.round(v[i]! * QUANT_SCALE)))
  return out
}

const windowRect = (w: number, xc: number, yt: number, portrait: RgbaImage): Rect | null => {
  const h = Math.round(w * FACE_ASPECT)
  const x = Math.max(0, Math.min(portrait.width - w, Math.round(xc - w / 2)))
  if (w > portrait.width || yt < 0 || yt + h > portrait.height) return null
  return { x, y: yt, w, h }
}

const windowVector = (portrait: RgbaImage, rect: Rect): Float32Array =>
  normalizedVector(cropResize(portrait, rect, DESCRIPTOR_SIZE.width, DESCRIPTOR_SIZE.height))

export function buildHeroTable(
  portraits: readonly PortraitRef[],
  learned: readonly LearnedIcon[] = [],
  // The colour behind the faces the table is matched against.
  backdrop: readonly [number, number, number] = PORTRAIT_BACKGROUND,
): HeroTable {
  const rows: { id: number; learned: boolean; source: number; v: Int8Array }[] = []
  const stored: HeroTable['portraits'] = []
  for (const { characterId, image, costume } of portraits) {
    const scale = costume ? COSTUME_SCALE : 1
    const portrait = cropResize(
      flatten(image, backdrop),
      { x: 0, y: 0, w: image.width, h: image.height },
      PORTRAIT_SIZE.width * scale,
      PORTRAIT_SIZE.height * scale,
    )
    // Only windows that fit are kept, so a row's window is its index in the block.
    const fitted = (costume ? COSTUME_GRID : ART_GRID).flatMap((window) => {
      const rect = windowRect(window.w, window.xc, window.yt, portrait)
      return rect ? [{ window, rect }] : []
    })
    const source =
      stored.push({
        image: portrait,
        windows: fitted.map((f) => f.window),
        scale,
        costume: !!costume,
      }) - 1
    for (const { rect } of fitted) {
      rows.push({
        id: characterId,
        learned: false,
        source,
        v: quantize(windowVector(portrait, rect)),
      })
    }
  }
  for (const icon of learned) {
    const v = decodeLearned(icon.descriptor)
    if (v) rows.push({ id: icon.characterId, learned: true, source: -1, v })
  }
  const ids = new Int32Array(rows.length)
  const learnedRows = new Uint8Array(rows.length)
  const sources = new Int32Array(rows.length)
  const vectors = new Int8Array(rows.length * DESCRIPTOR_LENGTH)
  rows.forEach((row, i) => {
    ids[i] = row.id
    learnedRows[i] = row.learned ? 1 : 0
    sources[i] = row.source
    vectors.set(row.v, i * DESCRIPTOR_LENGTH)
  })
  return { ids, learnedRows, sources, vectors, portraits: stored, clear: null }
}

// The mean and the factor that bring `n` entries to zero mean and one channel's share
// of a unit norm, as normalizedVector does over a whole face.
const normalOf = (at: (i: number) => number, n: number): { mean: number; scale: number } => {
  let mean = 0
  for (let i = 0; i < n; i++) mean += at(i)
  mean /= n
  let norm = 0
  for (let i = 0; i < n; i++) norm += (at(i) - mean) ** 2
  return { mean, scale: norm === 0 ? 0 : Math.sqrt(1 / CHANNELS / norm) }
}

/* The table for a screen that covers part of the face, sharing the given table's rows. */
export function withClearFace(table: HeroTable, covered: CoveredFace): HeroTable {
  const { width, height } = DESCRIPTOR_SIZE
  const entries: number[] = []
  for (let c = 0; c < CHANNELS; c++) {
    for (let y = covered.top; y < height; y++) {
      for (let x = 0; x < width - covered.right; x++) entries.push((c * height + y) * width + x)
    }
  }
  const n = entries.length / CHANNELS
  const scales = new Float32Array(table.ids.length * CHANNELS)
  for (let row = 0; row < table.ids.length; row++) {
    const base = row * DESCRIPTOR_LENGTH
    for (let c = 0; c < CHANNELS; c++) {
      const at = (i: number): number => table.vectors[base + entries[c * n + i]!]!
      scales[row * CHANNELS + c] = normalOf(at, n).scale
    }
  }
  return { ...table, clear: { entries: Int32Array.from(entries), scales } }
}

// A descriptor's clear part, normalised as a face of its own.
const clearPart = (v: Float32Array, { entries }: ClearFace): Float32Array => {
  const out = new Float32Array(entries.length)
  const n = entries.length / CHANNELS
  for (let from = 0; from < entries.length; from += n) {
    const { mean, scale } = normalOf((i) => v[entries[from + i]!]!, n)
    for (let i = from; i < from + n; i++) out[i] = (v[entries[i]!]! - mean) * scale
  }
  return out
}

export const encodeLearned = (v: Float32Array): string => {
  const q = quantize(v)
  let s = ''
  for (let i = 0; i < q.length; i++) s += String.fromCharCode(q[i]! + 128)
  return btoa(s)
}

export const decodeLearned = (encoded: string): Int8Array | null => {
  try {
    const s = atob(encoded)
    if (s.length !== DESCRIPTOR_LENGTH) return null
    const q = new Int8Array(s.length)
    for (let i = 0; i < s.length; i++) q[i] = s.charCodeAt(i) - 128
    return q
  } catch {
    return null
  }
}

/* The descriptor of a face crop of the shot. */
export const heroDescriptor = (shot: RgbaImage, box: Rect): Float32Array =>
  normalizedVector(cropResize(shot, box, DESCRIPTOR_SIZE.width, DESCRIPTOR_SIZE.height))

const portraitOfRow = (table: HeroTable, row: number): HeroTable['portraits'][number] | undefined =>
  table.portraits[table.sources[row]!]

const rowDot = (table: HeroTable, row: number, v: Float32Array): number => {
  const base = row * DESCRIPTOR_LENGTH
  const { vectors, clear } = table
  let s = 0
  if (!clear) {
    for (let i = 0; i < DESCRIPTOR_LENGTH; i++) s += vectors[base + i]! * v[i]!
    return s / QUANT_SCALE
  }
  // `v` has zero mean over the clear part, so the row's own mean there cancels out.
  const { entries, scales } = clear
  const n = entries.length / CHANNELS
  for (let c = 0; c < CHANNELS; c++) {
    let d = 0
    for (let i = c * n; i < (c + 1) * n; i++) d += vectors[base + entries[i]!]! * v[i]!
    s += d * scales[row * CHANNELS + c]!
  }
  return s
}

interface Lead {
  characterId: number
  score: number
  learned: boolean
  costume: boolean
  row: number
}

/* Rank the table against a face. `faces` are whole descriptors of the same
 * cell at small offsets, centre first: the centre picks each hero's best
 * row, the others re-score it, and the finer window grid re-scores the top
 * few portraits against the stored portrait. Up to `limit` candidates come
 * back. */
export function rankHeroes(
  table: HeroTable,
  faces: readonly Float32Array[],
  limit = CANDIDATES,
): HeroCandidate[] {
  const { clear } = table
  const alignments = clear ? faces.map((face) => clearPart(face, clear)) : faces
  const centre = alignments[0]
  if (!centre) return []
  const best = new Map<number, Lead>()
  for (let row = 0; row < table.ids.length; row++) {
    const score = rowDot(table, row, centre)
    const id = table.ids[row]!
    const learned = table.learnedRows[row] === 1
    // Learned rows rank as their own entries so a learned match is visible as such.
    const key = learned ? -id : id
    const cur = best.get(key)
    if (!cur || cur.score < score) {
      const costume = !learned && portraitOfRow(table, row)!.costume
      best.set(key, { characterId: id, score, learned, costume, row })
    }
  }
  // Every lead is re-scored at the offsets, which costs a fraction of the pass
  // above: a shortlist here would let learned rows push out a portrait that
  // leads only once its windows are refined. Each lead keeps its best score
  // over the offsets: the frame match's residual error differs per card, and a
  // hero that only fits at one offset is still that hero.
  const leads = [...best.values()]
  for (const lead of leads) {
    for (let k = 1; k < alignments.length; k++) {
      const s = rowDot(table, lead.row, alignments[k]!)
      if (s > lead.score) lead.score = s
    }
  }
  leads.sort((a, b) => b.score - a.score)

  // Learned rows have no windows to refine, so they must not consume the
  // portrait search budget.
  for (const lead of leads.filter((lead) => !lead.learned).slice(0, REFINE_KEEP)) {
    const portrait = portraitOfRow(table, lead.row)
    const coarse = portrait && coarseWindowOfRow(lead.row, table)
    if (!portrait || !coarse) continue
    const { scale } = portrait
    for (const dw of REFINE.w) {
      for (const dx of REFINE.xc) {
        for (const dy of REFINE.yt) {
          const rect = windowRect(
            coarse.w + dw * scale,
            coarse.xc + dx * scale,
            coarse.yt + dy * scale,
            portrait.image,
          )
          if (!rect) continue
          const face = windowVector(portrait.image, rect)
          const v = clear ? clearPart(face, clear) : face
          for (const a of alignments) {
            const s = dot(v, a)
            if (s > lead.score) lead.score = s
          }
        }
      }
    }
  }
  leads.sort((a, b) => b.score - a.score)
  return leads
    .slice(0, limit)
    .map(({ characterId, score, learned, costume }) => ({ characterId, score, learned, costume }))
}

// A row's window is its index within its portrait's block.
function coarseWindowOfRow(row: number, table: HeroTable): CropWindow | null {
  if (table.learnedRows[row] === 1) return null
  let start = row
  while (start > 0 && table.sources[start - 1] === table.sources[row]) start--
  return portraitOfRow(table, row)?.windows[row - start] ?? null
}

const HERO_SCORE_FLOOR = 0.35
const HERO_SURE_MARGIN = 0.1
// A hero with no picture in the references reads as whoever is most alike, at times
// well ahead of the rest: with a card's own hero left out, such a pick scored up to
// 0.69. A pick has to match well itself, not only lead.
const HERO_SURE_SCORE = 0.7
// A costume reference's looser framing and wider window search let it fit a
// stranger's face more closely than the art grid can, so its lead must be larger.
const COSTUME_SURE_MARGIN = 0.15

// Which other heroes a pick's lead is measured over: those no other cell took, or
// every one it was ranked against.
export type Rivals = 'untaken' | 'all'

/* Cards shown together field different heroes (a side's five), so the same hero
 * read twice goes to the surer cell and the other takes its next candidate. Returns
 * each cell's candidates reordered so the pick comes first, with its margin over
 * the best candidate of another hero, learned or bundled, and whether it is sure: a
 * good match by itself, with a margin that clears the bar. Learned rows rank as
 * their own candidates, so two faces taught as different heroes contest each other
 * here instead of one of them passing as sure. With `rivals` 'untaken' the margin
 * is over the candidates left once other cells took theirs; with 'all' over every
 * other hero, so a cell is never sure only because stronger cells took its rivals,
 * which on a screen of thirty cards would pass weak ones as sure. */
export function assignUnique(
  rankings: readonly HeroCandidate[][],
  rivals: Rivals = 'untaken',
): HeroIdentity[] {
  const order = rankings
    .map((cands, i) => ({
      i,
      lead: cands.length > 1 ? cands[0]!.score - cands[1]!.score : cands.length,
    }))
    .sort((a, b) => b.lead - a.lead)
  const taken = new Set<number>()
  const out: HeroIdentity[] = rankings.map(() => ({
    candidates: [],
    recognised: false,
    margin: 0,
    sure: false,
  }))
  for (const { i } of order) {
    const cands = rankings[i]!
    const pick = cands.find((c) => !taken.has(c.characterId) && c.score >= HERO_SCORE_FLOOR)
    if (!pick) {
      out[i] = {
        candidates: cands.filter((c) => !taken.has(c.characterId)),
        recognised: false,
        margin: 0,
        sure: false,
      }
      continue
    }
    taken.add(pick.characterId)
    const rest = cands.filter(
      (c) => c.characterId !== pick.characterId && !taken.has(c.characterId),
    )
    const next = (
      rivals === 'all' ? cands.filter((c) => c.characterId !== pick.characterId) : rest
    )[0]
    const margin = next ? pick.score - next.score : pick.score
    out[i] = {
      candidates: [pick, ...rest],
      recognised: true,
      margin,
      sure:
        pick.score >= HERO_SURE_SCORE &&
        margin >= (pick.costume ? COSTUME_SURE_MARGIN : HERO_SURE_MARGIN),
    }
  }
  return out
}
