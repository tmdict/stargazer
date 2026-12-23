/* The screenshot import's engine, under every import: decoding, the workers
 * that read screenshots and one more that sorts them, the reference images
 * they need, and the faces learned from corrections.
 * Module-level state for one opening of an import: closing it (`release`)
 * stops the workers and drops their references, and the next opening starts
 * them again; the learned faces stay in storage. Decoded screenshots wait here
 * and go to a reading worker one at a time each. Every import adds its files
 * through `addFiles`, which sorts each before the import places it. The
 * references come in two parts (lib/import/kinds), each fetched once per
 * opening, and every reading worker holds its own copy of each. Images never
 * leave the device: the references are fetched, the screenshots are drawn to
 * a canvas and handed to the workers as pixels. */

import { computed, ref, shallowRef, type ComputedRef, type Ref } from 'vue'

import { isBaseHeroId } from '@/lib/characters/character'
import { companionImages, ownerImages } from '@/lib/characters/companion'
import { toPhantimalId } from '@/lib/characters/phantimal'
import { FRAME_NAMES } from '@/lib/import/card/frames'
import type { HeroReading, LearnedIcon, PortraitRef } from '@/lib/import/card/types'
import type { RgbaImage } from '@/lib/import/core/types'
import {
  partsOf,
  type ImportKind,
  type ImportReading,
  type ReferencePart,
} from '@/lib/import/kinds'
import {
  addLearnedIcon,
  dropLearnedIcon,
  parseLearnedIcons,
  readLearnedIcons,
  serializeLearnedIcons,
} from '@/lib/import/learned'
import { FORMATION_MAX_WIDTH } from '@/lib/import/screens/formation/layout'
import { MATCHUP_MAX_WIDTH } from '@/lib/import/screens/matchup/layout'
import { RESULT_MAX_WIDTH } from '@/lib/import/screens/result/layout'
import { ROSTER_MAX_WIDTH } from '@/lib/import/screens/roster/layout'
import { SORT_WIDTH } from '@/lib/import/sort'
import examplesUrl from '@/pack/screenshot-import/hero-icons.json?url'
import { useGameDataStore } from '@/stores/gameData'
import { loadImportFrames, loadMatcherPortraits, loadOutfitPortraits } from '@/utils/imageLoader'
import { readStorage, watchStorage, writeStorage } from '@/utils/storage'
import type {
  HeroReferences,
  ImportRequest,
  ImportResponse,
  MatchReferences,
} from '@/workers/import.worker'

const LEARNED_KEY = 'stargazer.import.learned'

// `waiting` until a reading worker takes the shot, then `reading`.
export type ShotStatus = 'waiting' | 'reading' | 'ready' | 'failed'
// Why a shot failed: its file, no reading worker with the references (it stays
// queued for the next load), a reading worker that stopped while reading it
// (its pixels are gone), or the reading throwing on it.
export type ShotError = 'too-small' | 'unsupported' | 'references' | 'worker' | 'read'

export type ReferenceStatus = 'idle' | 'loading' | 'ready' | 'failed'

// What the engine needs of an import's screenshot: it moves the shot through
// waiting, reading, ready and failed. A file of the same name and size is the
// same screenshot added again.
export interface EngineShot {
  id: string
  kind: ImportKind
  name: string
  size: number
  status: ShotStatus
  error: ShotError | null
}

// An import's own screenshots: the engine finds them here, and hands each
// reading to `apply` for the import to keep. `kinds`: the kinds it reads,
// which set the references its screenshots wait for.
export interface ShotSession {
  kinds: readonly ImportKind[]
  shots: () => readonly EngineShot[]
  apply: (id: string, reading: ImportReading) => void
}

// Where an import puts an added file once the sorter has looked at it: read as
// `kind`, or turned away and counted under the kind given.
export type Placement<K extends ImportKind> = { kind: K } | { refused: ImportKind }

export interface Intake<K extends ImportKind, S extends EngineShot> {
  place: (sorted: ImportKind | null) => Placement<K>
  // The import's shot for a file it reads, added to its list.
  add: (file: File, kind: K) => S
}

export interface IntakeResult {
  added: number
  refused: Partial<Record<ImportKind, number>>
  // Files already among the shots.
  skipped: number
  // The import closed before every file was placed.
  closed: boolean
}

// Narrower screenshots are refused unread: below 400 px the readers make many
// more wrong readings marked sure, which the review never asks about.
const MIN_WIDTH = 400

const MAX_WIDTHS: Record<ImportKind, number> = {
  result: RESULT_MAX_WIDTH,
  formation: FORMATION_MAX_WIDTH,
  replay: RESULT_MAX_WIDTH,
  roster: ROSTER_MAX_WIDTH,
  matchup: MATCHUP_MAX_WIDTH,
}

const PARTS: readonly ReferencePart[] = ['heroes', 'match']

const sessions = new Set<ShotSession>()
// A part is ready once a reading worker holds it.
const partStatus: Record<ReferencePart, Ref<ReferenceStatus>> = {
  heroes: ref('idle'),
  match: ref('idle'),
}
// Each part once fetched, kept while the import is open so a worker started
// later gets its own copy (the learned faces travel with the hero part).
const loaded: {
  heroes: Omit<HeroReferences, 'learned'> | null
  match: MatchReferences | null
} = { heroes: null, match: null }
// Shallow, and only ever replaced: the list is posted to the workers as is,
// and a reactive proxy cannot be structured-cloned.
const learned = shallowRef<LearnedIcon[]>([])
let learnedLoaded = false
// The reading workers, each with the parts it holds and the shot it reads.
interface Reader {
  worker: Worker
  parts: Set<ReferencePart>
  reading: string | null
}
const readers: Reader[] = []
// A reader failed in this opening. The pool then stops growing: a device short
// of memory would fail every new reader the same way, each after copying the
// references.
let readerFailed = false
// One more worker of the same kind sorts the screenshots added, so each is
// sorted at once even while the readers are busy. It is ready once it holds
// the arena that tells a replay frame.
let sorter: Promise<Worker> | null = null
// The arena picture, fetched once per opening and copied to each worker.
let arena: Promise<RgbaImage> | null = null
const sorting = new Map<string, (kind: ImportKind | null) => void>()
let nextSortId = 1
// The current opening of an import. Work still in flight from an earlier one
// (a decode, a reference fetch) checks this before touching the current state.
let opening = 0
// Decoded shots waiting for a reading worker, oldest first. A shot failed by
// the references stays queued for the retry the next load makes.
const queue: { id: string; image: RgbaImage; kind: ImportKind }[] = []

const findShot = (id: string): { shot: EngineShot; session: ShotSession } | null => {
  for (const session of sessions) {
    const shot = session.shots().find((s) => s.id === id)
    if (shot) return { shot, session }
  }
  return null
}

const unread = (shot: EngineShot): boolean => shot.status === 'waiting' || shot.status === 'reading'

const failShot = (shot: EngineShot, error: ShotError): void => {
  shot.status = 'failed'
  shot.error = error
}

// Fail the shots not yet read, those that need `part` when one is given.
const failUnreadShots = (part?: ReferencePart): void => {
  for (const session of sessions) {
    for (const shot of session.shots()) {
      if (unread(shot) && (!part || partsOf(shot.kind).includes(part))) {
        failShot(shot, 'references')
      }
    }
  }
}

const holdLearned = (next: LearnedIcon[]): void => {
  learned.value = next
  const message: ImportRequest = { type: 'learned', learned: next }
  for (const reader of readers) reader.worker.postMessage(message)
}

// The faces as stored, followed when another tab teaches one: a lesson here is
// saved with the whole list and would drop the other tab's.
const loadLearned = (): void => {
  if (learnedLoaded) return
  learnedLoaded = true
  const read = (): void => holdLearned(parseLearnedIcons(readStorage(LEARNED_KEY)))
  read()
  watchStorage(LEARNED_KEY, read)
}

// Image decoding, on the main thread.

const drawToImage = (source: ImageBitmap, width: number, height: number): RgbaImage => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')
  ctx.drawImage(source, 0, 0, width, height)
  const data = ctx.getImageData(0, 0, width, height)
  return { width, height, data: data.data }
}

const drawUpToWidth = (bitmap: ImageBitmap, maxWidth: number): RgbaImage => {
  const width = Math.min(bitmap.width, maxWidth)
  return drawToImage(bitmap, width, Math.round((bitmap.height * width) / bitmap.width))
}

const fetchImage = async (url: string, maxWidth?: number): Promise<RgbaImage> => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  const bitmap = await createImageBitmap(await response.blob())
  try {
    const scale = maxWidth && bitmap.width > maxWidth ? maxWidth / bitmap.width : 1
    return drawToImage(bitmap, Math.round(bitmap.width * scale), Math.round(bitmap.height * scale))
  } finally {
    bitmap.close()
  }
}

// A pattern rather than an import, so dev without the pack still runs and the
// import reports the picture as a missing reference.
const arenaUrl: string | undefined = Object.values(
  import.meta.glob<string>('@/pack/screenshot-import/replay-arena.png', {
    eager: true,
    import: 'default',
  }),
)[0]

// A failed fetch is forgotten, so the next open tries again.
const loadArena = (): Promise<RgbaImage> =>
  (arena ??= (
    arenaUrl ? fetchImage(arenaUrl) : Promise.reject(new Error('no arena picture'))
  ).catch((error: unknown) => {
    arena = null
    throw error
  }))

const copyImage = (image: RgbaImage): RgbaImage => ({ ...image, data: image.data.slice() })

export const imageToDataUrl = (image: RgbaImage): string => {
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  // RgbaImage admits any ArrayBufferLike behind its pixels; ImageData wants a
  // plain ArrayBuffer, so they are copied into one.
  ctx.putImageData(
    new ImageData(new Uint8ClampedArray(image.data), image.width, image.height),
    0,
    0,
  )
  return canvas.toDataURL('image/jpeg', 0.85)
}

// The references and the reading workers.

// Outfit references; a single file that fails to load is skipped, the rest
// still count.
const loadCostumes = async (idOf: (slug: string) => number | undefined): Promise<PortraitRef[]> => {
  const jobs: Promise<PortraitRef | null>[] = []
  for (const [slug, loaders] of Object.entries(loadOutfitPortraits())) {
    const characterId = idOf(slug)
    if (characterId === undefined) continue
    for (const load of loaders) {
      jobs.push(
        load()
          .then((url) => fetchImage(url))
          .then((image) => ({ characterId, image, costume: true }))
          .catch(() => null),
      )
    }
  }
  return (await Promise.all(jobs)).filter((ref): ref is PortraitRef => ref !== null)
}

const fetchExamples = async (): Promise<LearnedIcon[]> => {
  const response = await fetch(examplesUrl)
  if (!response.ok) throw new Error(`${examplesUrl}: ${response.status}`)
  return readLearnedIcons(await response.json())
}

// The hero part every import reads with: the frames, the hero portraits, the
// costumes and the approved face examples.
async function loadHeroPart(): Promise<Omit<HeroReferences, 'learned'>> {
  const gameData = useGameDataStore()
  const portraitLoaders = loadMatcherPortraits()
  const heroes = gameData.characters.filter(
    (c) => isBaseHeroId(c.id) && !c.placeholder && portraitLoaders[c.name],
  )
  const ids = new Map(gameData.characters.map((c) => [c.name, c.id]))
  const frameLoaders = loadImportFrames()
  const [portraits, costumes, frames, curated] = await Promise.all([
    Promise.all(
      heroes.map(async (hero) => ({
        characterId: hero.id,
        image: await fetchImage(await portraitLoaders[hero.name]!()),
      })),
    ),
    loadCostumes((slug) => ids.get(slug)),
    Promise.all(
      FRAME_NAMES.map(async (name) => {
        const load = frameLoaders[name]
        if (!load) throw new Error(`no frame reference ${name}`)
        return fetchImage(await load())
      }),
    ),
    fetchExamples(),
  ])
  return { frames, portraits: [...portraits, ...costumes], curated }
}

// The match part the team import adds: artifact icons, the units a formation
// board can field, and the arena of replay frames.
async function loadMatchPart(): Promise<MatchReferences> {
  const gameData = useGameDataStore()
  const portraitLoaders = loadMatcherPortraits()
  // An icon that fails to load is skipped like a costume: the frames are the
  // only references the reading cannot do without.
  const artifacts = (
    await Promise.all(
      gameData.artifacts.map((artifact) =>
        fetchImage(gameData.getArtifactImage(artifact.name), 128)
          .then((image) => ({ artifactId: artifact.id, image }))
          .catch(() => null),
      ),
    )
  ).filter((ref): ref is MatchReferences['artifacts'][number] => ref !== null)
  // A picture under a unit id, with its outfits; one that fails to load is
  // skipped.
  const outfitLoaders = loadOutfitPortraits()
  const pictures = async (jobs: { characterId: number; name: string }[]): Promise<PortraitRef[]> =>
    (
      await Promise.all(
        jobs
          .flatMap(({ characterId, name }) => [
            (async () => ({
              characterId,
              image: await fetchImage(await portraitLoaders[name]!()),
            }))(),
            ...(outfitLoaders[name] ?? []).map(async (load) => ({
              characterId,
              image: await fetchImage(await load()),
              costume: true,
            })),
          ])
          .map((job) => job.catch(() => null)),
      )
    ).filter((ref): ref is PortraitRef => ref !== null)
  // The units standing on a formation board that are not heroes, and the
  // heroes a board draws with a picture of their own.
  const [units, board] = await Promise.all([
    pictures([
      ...gameData.phantimals.map(({ id, name }) => ({ characterId: toPhantimalId(id), name })),
      ...companionImages().map(({ unitId, image }) => ({ characterId: unitId, name: image })),
    ]),
    pictures(ownerImages().map(({ unitId, image }) => ({ characterId: unitId, name: image }))),
  ])
  // Only replay frames need the arena, so the rest read without it.
  return { artifacts, units, board, arena: await loadArena().then(copyImage, () => null) }
}

// A reader's own copy of a fetched part, its pixels handed over with it. A device
// short of memory can fail on the copy as it would building the reader's tables.
const postPart = (reader: Reader, part: ReferencePart): void => {
  try {
    if (part === 'heroes' && loaded.heroes) {
      const frames = loaded.heroes.frames.map(copyImage)
      const portraits = loaded.heroes.portraits.map((p) => ({ ...p, image: copyImage(p.image) }))
      const message: ImportRequest = {
        type: 'heroes',
        frames,
        portraits,
        curated: loaded.heroes.curated,
        learned: learned.value,
      }
      reader.worker.postMessage(message, [
        ...frames.map((f) => f.data.buffer),
        ...portraits.map((p) => p.image.data.buffer),
      ])
    }
    if (part === 'match' && loaded.match) {
      const artifacts = loaded.match.artifacts.map((a) => ({ ...a, image: copyImage(a.image) }))
      const units = loaded.match.units.map((u) => ({ ...u, image: copyImage(u.image) }))
      const board = loaded.match.board.map((b) => ({ ...b, image: copyImage(b.image) }))
      const arena = loaded.match.arena && copyImage(loaded.match.arena)
      const message: ImportRequest = { type: 'match', artifacts, units, board, arena }
      reader.worker.postMessage(message, [
        ...artifacts.map((a) => a.image.data.buffer),
        ...units.map((u) => u.image.data.buffer),
        ...board.map((b) => b.image.data.buffer),
        ...(arena ? [arena.data.buffer] : []),
      ])
    }
  } catch (error) {
    console.error('Screenshot import references failed', error)
    dropReader(reader)
  }
}

// How many workers an import reads with, each holding its own copy of the
// references. Safari and Firefox report no memory, so a touch screen that does
// not, most likely a phone, counts as having little and a computer as plenty.
const poolSize = (): number => {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  if (memory !== undefined && memory < 4) return 1
  const touch = matchMedia('(pointer: coarse)').matches
  const plenty = memory === undefined ? !touch : memory >= 8
  const limit = touch ? (plenty ? 3 : 2) : plenty ? 5 : 3
  return Math.max(1, Math.min(limit, (navigator.hardwareConcurrency || 2) - 1))
}

// Each free reader takes the oldest waiting shot whose parts it holds; shots
// beyond the readers free for them start more readers.
const dispatch = (): void => {
  for (const reader of readers) {
    if (reader.reading !== null) continue
    const at = queue.findIndex((read) => partsOf(read.kind).every((p) => reader.parts.has(p)))
    if (at < 0) continue
    const next = queue.splice(at, 1)[0]!
    reader.reading = next.id
    const found = findShot(next.id)
    if (found) found.shot.status = 'reading'
    const message: ImportRequest = { type: 'read', ...next }
    reader.worker.postMessage(message, [next.image.data.buffer])
  }
  if (readers.length === 0 || readerFailed) return
  const busy = readers.filter((r) => r.reading !== null).length
  const wanted = Math.min(poolSize(), busy + queue.length)
  while (readers.length < wanted && !readerFailed) startReader()
}

const onMessage = (reader: Reader, msg: ImportResponse): void => {
  // A stopped worker's last message can still arrive, and its `ready` would
  // mark a part held that no reader holds.
  if (!readers.includes(reader)) return
  if (msg.type === 'ready') {
    reader.parts.add(msg.part)
    partStatus[msg.part].value = 'ready'
    // Includes shots failed by an earlier reference load; this one reads them.
    for (const { id, kind } of queue) {
      const found = findShot(id)
      if (!found || !partsOf(kind).every((p) => partStatus[p].value === 'ready')) continue
      found.shot.status = 'waiting'
      found.shot.error = null
    }
    dispatch()
    return
  }
  if (msg.type === 'error') {
    if (msg.id === null) {
      // A part's tables failed to build in this reader. The others may hold
      // them, so only this one goes.
      console.error('Screenshot import references failed', msg.message)
      if (msg.part) dropReader(reader)
      return
    }
    if (reader.reading === msg.id) reader.reading = null
    const found = findShot(msg.id)
    if (found) {
      console.error(`Screenshot import could not read ${found.shot.name}`, msg.message)
      failShot(found.shot, 'read')
    }
    dispatch()
    return
  }
  // Sorting is the sorter's.
  if (msg.type !== 'reading') return
  if (reader.reading === msg.id) reader.reading = null
  const found = findShot(msg.id)
  if (found) {
    found.shot.status = 'ready'
    found.shot.error = null
    found.session.apply(msg.id, msg.reading)
  }
  dispatch()
}

const startSorter = async (): Promise<Worker> => {
  const started = new Worker(new URL('../workers/import.worker.ts', import.meta.url), {
    type: 'module',
  })
  started.onmessage = (event: MessageEvent<ImportResponse>) => {
    const msg = event.data
    if (msg.type !== 'sorted' && msg.type !== 'error') return
    if (msg.id === null) return
    const done = sorting.get(msg.id)
    if (!done) return
    sorting.delete(msg.id)
    done(msg.type === 'sorted' ? msg.kind : null)
  }
  started.onerror = () => {
    started.terminate()
    sorter = null
    for (const done of sorting.values()) done(null)
    sorting.clear()
  }
  try {
    const image = copyImage(await loadArena())
    const message: ImportRequest = { type: 'arena', image }
    started.postMessage(message, [image.data.buffer])
  } catch {
    // Screenshots are still sorted, with no replay frame told.
  }
  return started
}

/* Which import and kind a screenshot shows; null when it cannot be told, and
   the caller's default stands. */
const sortShot = async (bitmap: ImageBitmap): Promise<ImportKind | null> => {
  const image = drawUpToWidth(bitmap, SORT_WIDTH)
  const started = (sorter ??= startSorter())
  const target = await started
  // The sorter failed while starting, and its error answered the sorts it had.
  if (sorter !== started) return null
  const id = `sort-${nextSortId++}`
  return new Promise((resolve) => {
    sorting.set(id, resolve)
    const message: ImportRequest = { type: 'sort', id, image }
    target.postMessage(message, [image.data.buffer])
  })
}

// A reader started with its own copy of every part fetched so far; later parts
// reach it as they load.
const startReader = (): void => {
  const reader: Reader = {
    worker: new Worker(new URL('../workers/import.worker.ts', import.meta.url), {
      type: 'module',
    }),
    parts: new Set(),
    reading: null,
  }
  reader.worker.onmessage = (event: MessageEvent<ImportResponse>) => onMessage(reader, event.data)
  reader.worker.onerror = () => dropReader(reader)
  readers.push(reader)
  for (const part of PARTS) postPart(reader, part)
}

/* A reader that fails is dropped, and the shot it was reading goes with it;
 * with none left the references count as failed, and the next attempt starts
 * a fresh one, which reads the shots still queued. */
function dropReader(reader: Reader): void {
  const at = readers.indexOf(reader)
  // Already dropped: a crash can follow the error that dropped it.
  if (at < 0) return
  readers.splice(at, 1)
  reader.worker.terminate()
  readerFailed = true
  const lost = reader.reading === null ? null : findShot(reader.reading)
  if (lost) failShot(lost.shot, 'worker')
  if (readers.length > 0) {
    dispatch()
    return
  }
  for (const part of PARTS) {
    if (partStatus[part].value !== 'idle') partStatus[part].value = 'failed'
  }
  failUnreadShots()
}

// Fetch a part once and give every reader its copy; ready once one says so.
async function ensurePart(part: ReferencePart): Promise<void> {
  const status = partStatus[part]
  if (status.value === 'ready' || status.value === 'loading') return
  status.value = 'loading'
  const mine = opening
  try {
    if (readers.length === 0) startReader()
    // Fetched before every reader failed: the reader just started has its copy.
    if (loaded[part]) return
    // Kept only for the opening that asked: an import closed meanwhile has
    // dropped its readers, and the next opening fetches its own.
    if (part === 'heroes') {
      const heroes = await loadHeroPart()
      if (mine !== opening) return
      loaded.heroes = heroes
    } else {
      const match = await loadMatchPart()
      if (mine !== opening) return
      loaded.match = match
    }
    for (const reader of [...readers]) postPart(reader, part)
  } catch (error) {
    if (mine !== opening) return
    // Left in the console: the modal only says the references failed, and
    // the failing URL is what a bug report needs.
    console.error('Screenshot import references failed to load', error)
    status.value = 'failed'
    failUnreadShots(part)
  }
}

// The shots: decoding, queueing and adding them.

const decodeFile = async (file: Blob): Promise<ImageBitmap | null> => {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    return null
  }
}

// Queue a shot from its decoded file, null when the file did not decode. With a
// part it needs failed the shot fails too, but its pixels stay queued for the
// retry the next load makes.
const queueShot = (shot: EngineShot, bitmap: ImageBitmap | null): void => {
  if (!bitmap) return failShot(shot, 'unsupported')
  if (bitmap.width < MIN_WIDTH) return failShot(shot, 'too-small')
  try {
    queue.push({
      id: shot.id,
      image: drawUpToWidth(bitmap, MAX_WIDTHS[shot.kind]),
      kind: shot.kind,
    })
  } catch {
    return failShot(shot, 'unsupported')
  }
  if (partsOf(shot.kind).some((p) => partStatus[p].value === 'failed')) {
    failShot(shot, 'references')
  }
  dispatch()
}

// A shot the import let go of: its waiting read is dropped, and a reading
// already under way finds no shot to give it to.
const dropShot = (id: string): void => {
  const at = queue.findIndex((read) => read.id === id)
  if (at >= 0) queue.splice(at, 1)
}

const saveLearned = (next: LearnedIcon[]): void => {
  holdLearned(next)
  writeStorage(LEARNED_KEY, serializeLearnedIcons(next))
}

/* Teach a face as a hero; with no hero, take back what the face was taught. */
const learnFace = (characterId: number | null, descriptor: Float32Array): void => {
  if (characterId !== null) {
    saveLearned(addLearnedIcon(learned.value, characterId, descriptor, Date.now()))
    return
  }
  const next = dropLearnedIcon(learned.value, descriptor)
  if (next.length !== learned.value.length) saveLearned(next)
}

/* What a hero correction teaches. `cells` are one card as each screenshot
 * shows it, those whose frame placed the face surely by the import's own test
 * (else the crop may be off the face). A card a face example named takes the
 * pick as its own lesson however sure it was, since a wrong lesson matches the
 * face it was taught perfectly. Any other card the reader was sure of teaches
 * nothing. Of the rest the first teaches its face, unless the pick is the
 * reader's own top candidate or no hero, which takes back what the face was
 * taught; the others take back what each was taught on its own. */
const learnCorrection = (
  cells: readonly Pick<HeroReading, 'sure' | 'candidates' | 'descriptor'>[],
  characterId: number | null,
): void => {
  for (const cell of cells) {
    if (cell.candidates[0]?.learned) learnFace(characterId, cell.descriptor)
  }
  cells
    .filter((cell) => !cell.sure && !cell.candidates[0]?.learned)
    .forEach((cell, i) => {
      const teach = i === 0 && cell.candidates[0]?.characterId !== characterId
      learnFace(teach ? characterId : null, cell.descriptor)
    })
}

const forgetLearned = (): void => saveLearned([])

/* Stop the workers and drop their references and every waiting read, so a
 * closed import holds none of that memory. */
const release = (): void => {
  opening++
  for (const reader of readers) reader.worker.terminate()
  readers.length = 0
  readerFailed = false
  queue.length = 0
  loaded.heroes = null
  loaded.match = null
  arena = null
  void sorter?.then((w) => w.terminate())
  sorter = null
  for (const done of sorting.values()) done(null)
  sorting.clear()
  for (const part of PARTS) partStatus[part].value = 'idle'
}

// The status of the parts an import reads with: failed or loading if any is,
// ready once all are.
const statusOf = (parts: readonly ReferencePart[]): ReferenceStatus => {
  const statuses = parts.map((p) => partStatus[p].value)
  if (statuses.includes('failed')) return 'failed'
  if (statuses.includes('loading')) return 'loading'
  return statuses.every((st) => st === 'ready') ? 'ready' : 'idle'
}

export interface ImportEngine {
  referenceStatus: ComputedRef<ReferenceStatus>
  learnedCount: ComputedRef<number>
  // The screenshots read and to read, counting files still being sorted and
  // added, while any is not yet read.
  progress: ComputedRef<{ read: number; total: number } | null>
  ensureReferences: () => Promise<void>
  addFiles: <K extends ImportKind, S extends EngineShot>(
    files: File[],
    intake: Intake<K, S>,
  ) => Promise<IntakeResult>
  dropShot: (id: string) => void
  release: () => void
  learnCorrection: typeof learnCorrection
  forgetLearned: () => void
}

const learnedCount = computed(() => learned.value.length)

// The engine for an import's session of shots.
export function useImportEngine(session: ShotSession): ImportEngine {
  loadLearned()
  sessions.add(session)
  const parts = [...new Set(session.kinds.flatMap(partsOf))]
  const ensureReferences = async (): Promise<void> => {
    await Promise.all(parts.map(ensurePart))
  }
  const adding = ref(0)

  /* Each file is sorted, then placed by the import: read as the kind it
   * gives, or turned away. A file already among the shots is skipped, unless
   * its shot failed for a reason outside the file, which adding it again reads
   * once more. One at a time, so the shots keep the files' order. Adding stops
   * when the import closes. */
  const addNow = async <K extends ImportKind, S extends EngineShot>(
    files: File[],
    { place, add }: Intake<K, S>,
    mine: number,
  ): Promise<IntakeResult> => {
    const open = (): boolean => mine === opening
    const result: IntakeResult = { added: 0, refused: {}, skipped: 0, closed: false }
    let settled = 0
    const settle = (): void => {
      settled++
      adding.value--
    }
    try {
      for (const file of files) {
        if (!open()) break
        const same = session.shots().find((s) => s.name === file.name && s.size === file.size)
        if (same) {
          result.skipped++
          if (same.error === 'worker' || same.error === 'references') {
            const again = await decodeFile(file)
            try {
              if (!open()) break
              dropShot(same.id)
              same.status = 'waiting'
              same.error = null
              queueShot(same, again)
            } finally {
              again?.close()
            }
          }
          settle()
          continue
        }
        const bitmap = await decodeFile(file)
        try {
          if (!open()) break
          const sorted = bitmap && (await sortShot(bitmap).catch(() => null))
          if (!open()) break
          const placed = place(sorted)
          settle()
          if ('refused' in placed) {
            result.refused[placed.refused] = (result.refused[placed.refused] ?? 0) + 1
            continue
          }
          result.added++
          queueShot(add(file, placed.kind), bitmap)
        } finally {
          bitmap?.close()
        }
      }
    } finally {
      adding.value -= files.length - settled
    }
    result.closed = !open()
    return result
  }

  // Calls run one after another: two at once would each miss the file the
  // other is still sorting and list it twice.
  let lastAdd: Promise<void> | null = null
  const addFiles = <K extends ImportKind, S extends EngineShot>(
    files: File[],
    intake: Intake<K, S>,
  ): Promise<IntakeResult> => {
    void ensureReferences()
    const mine = opening
    adding.value += files.length
    const run = lastAdd
      ? lastAdd.then(() => addNow(files, intake, mine))
      : addNow(files, intake, mine)
    const done: Promise<void> = run
      .catch(() => undefined)
      .then(() => {
        if (lastAdd === done) lastAdd = null
      })
    lastAdd = done
    return run
  }

  return {
    referenceStatus: computed(() => statusOf(parts)),
    learnedCount,
    progress: computed(() => {
      const shots = session.shots()
      const pending = adding.value + shots.filter(unread).length
      const total = shots.length + adding.value
      return pending ? { read: total - pending, total } : null
    }),
    ensureReferences,
    addFiles,
    dropShot,
    release,
    learnCorrection,
    forgetLearned,
  }
}
