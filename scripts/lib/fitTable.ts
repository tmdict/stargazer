// The generator's fit table as npm run data and npm run fits handle it: the
// app's code for it, built by Vite so its imports resolve, and the stamp that
// says what a table was made from. The app uses a table only while its stamp is
// the one this code and data file give, so a change to a rule, a list, the
// engine or the PvP data leaves the fit checks to the browser until npm run fits
// makes the table again.

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { basename, join, relative, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import ts from 'typescript'
import { build } from 'vite'

import { FITS_FILE, FITS_MODULE, writeFitsModule } from './dataPack.ts'

const ENTRY = 'src/lib/pvp/generator/fitTable.ts'
const CACHE = 'node_modules/.cache/fits'
const DATA_FILE = 'pvp/pvp.bin'
const KEY_FILE = 'pvp/pvp.key'

// These pack files stay out of a stamp's file list: a stamp takes the data
// file by itself, the key changes only with it, and the table's address is in
// the build or not by the stamp. Any pack file in the fit code that is none of
// these, PACK_GAME_DATA or PACK_READ_BY_CODE would change a table's rows without
// changing its stamp.
const PACK_COPY = 'src/pack/'
const PACK_FILES = [DATA_FILE, KEY_FILE, FITS_FILE, FITS_MODULE].map(
  (file) => `${PACK_COPY}${file}`,
)

// Game data the fit check reads from the pack: who holds which charm decides
// whose charm rules apply. A stamp takes it as it takes this repo's files.
const PACK_GAME_DATA = [`${PACK_COPY}text/skill/hero-charms.json`]

// The check reads one thing of the opening table, who is protected as a battle
// starts, which decides whom a skill passes over. A stamp takes that much of it,
// as the fit code answers it (`boardProtections`), in place of the table and of
// the files that read it.
const PACK_READ_BY_CODE = [`${PACK_COPY}opening/table.ts`]
const OPENING_FOLDER = 'src/lib/opening/'
const OPENING_ANSWER = `${OPENING_FOLDER}before.ts`
const readsOpening = (file: string): boolean =>
  file.startsWith(OPENING_FOLDER) && file !== OPENING_ANSWER

// The hero and phantimal data files, which a row reads through the app's
// `rowInputs`.
const UNIT_FOLDERS = ['src/data/character/', 'src/data/seasonal/phantimal/']

// A hero's skill file counts for the rows its hero is in, as long as only the
// module that registers every skill imports it. A file another module takes
// something from counts for every row.
const SKILL_FOLDER = 'src/lib/skills/characters/'
const SKILL_REGISTRAR = 'src/lib/skills/skill.ts'

interface SlFile {
  everyMap: { heroes: number[] }[]
}

// The app module's exports (src/lib/pvp/generator/fitTable.ts). A row, the
// lists and weights it read, and a table pass through the scripts unread.
export interface FitCode {
  decodeSlData(bytes: Uint8Array): Promise<SlFile>
  decodeSlFits(bytes: Uint8Array, data: SlFile): Promise<{ stamp: string }>
  encodeSlFits(table: unknown): Promise<Uint8Array>
  fitRow(data: SlFile, heroes: number[], plain: boolean): { row: unknown; reads: unknown }
  rowInputs(data: SlFile, team: SlFile['everyMap'][number], plain: boolean, reads: unknown): unknown
  rowUnits(data: SlFile, team: SlFile['everyMap'][number], plain: boolean): string[]
  fitTable(stamp: string, seasonal: unknown[], plain: unknown[]): unknown
  boardProtections(): unknown
}

export const digest = (...parts: (string | Uint8Array)[]): string => {
  const hash = createHash('sha256')
  for (const part of parts) hash.update(part)
  return hash.digest('hex')
}

export const cacheFolder = (root: string): string => join(root, CACHE)

export const loadFitCode = async (file: string): Promise<FitCode> =>
  (await import(pathToFileURL(file).href)) as FitCode

export interface BuiltFitCode {
  file: string
  // The files of this repo it is made of, and the skill files among them that
  // count for their own hero's rows alone.
  files: string[]
  heroFiles: string[]
  drop: () => void
}

/** Builds the app's code for the fit table into a folder of its own, which
 * `drop` removes. */
export async function buildFitCode(root: string): Promise<BuiltFitCode> {
  mkdirSync(cacheFolder(root), { recursive: true })
  const outDir = mkdtempSync(join(cacheFolder(root), 'code-'))
  const drop = (): void => rmSync(outDir, { recursive: true, force: true })
  const fileOf = (id: string): string =>
    relative(root, id.replace(/\?.*$/, '')).split(sep).join('/')
  const heroFiles: string[] = []
  const usersOfOpening = new Set<string>()
  try {
    const built = await build({
      configFile: false,
      root,
      resolve: { alias: { '@': join(root, 'src') } },
      logLevel: 'error',
      build: { ssr: ENTRY, outDir, minify: false, copyPublicDir: false },
      plugins: [
        {
          name: 'importers',
          buildEnd() {
            for (const id of this.getModuleIds()) {
              const file = fileOf(id)
              const importers = (this.getModuleInfo(id)?.importers ?? []).map(fileOf)
              if (
                file.startsWith(SKILL_FOLDER) &&
                importers.every((importer) => importer === SKILL_REGISTRAR)
              )
                heroFiles.push(file)
              if (readsOpening(file) || PACK_READ_BY_CODE.includes(file))
                for (const importer of importers) usersOfOpening.add(importer)
            }
          },
        },
      ],
    })
    const chunks = [built]
      .flat()
      .flatMap((result) => ('output' in result ? result.output : []))
      .filter((part) => part.type === 'chunk')
    const [code] = chunks
    if (chunks.length !== 1 || !code) throw new Error('The fit code did not build as one file')
    const ids = code.moduleIds.map(fileOf)
    const other = ids.find(
      (file) =>
        file.startsWith(PACK_COPY) &&
        ![...PACK_FILES, ...PACK_GAME_DATA, ...PACK_READ_BY_CODE].includes(file),
    )
    if (other) throw new Error(`The fit code reads ${other}, which no stamp covers`)
    const user = ids.find((file) => usersOfOpening.has(file) && !file.startsWith(OPENING_FOLDER))
    if (user) throw new Error(`${user} reads more of the opening table than a stamp covers`)
    const files = ids.filter(
      (file) =>
        file.startsWith('src/') &&
        !readsOpening(file) &&
        (!file.startsWith(PACK_COPY) || PACK_GAME_DATA.includes(file)),
    )
    return {
      file: join(outDir, code.fileName),
      files: [...new Set(files)].sort(),
      heroFiles: heroFiles.sort(),
      drop,
    }
  } catch (error) {
    drop()
    throw error
  }
}

// A file as a digest takes it: a script without its comments, types and
// layout, and a JSON file's values without its mechanic tags, which no placement
// reads, so an edit to those alone leaves a table and its kept rows in use. The
// transpiler keeps one piece of layout: whether an object or array literal spans
// several lines, so reflowing one counts.
function content(file: string, text: string): string {
  if (file.endsWith('.json'))
    return JSON.stringify(JSON.parse(text), (key, value: unknown) =>
      key === 'tags' ? undefined : value,
    )
  if (!file.endsWith('.ts')) return text
  return ts.transpileModule(text, {
    compilerOptions: {
      removeComments: true,
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
    },
  }).outputText
}

const digestFiles = (root: string, files: readonly string[]): string =>
  digest(
    ...files.flatMap((file) => [
      file,
      digest(content(file, readFileSync(join(root, file), 'utf8'))),
    ]),
  )

const digestOwn = (code: FitCode): string => digest(JSON.stringify(code.boardProtections()))

/** What a table is made from, as its stamp: the data file, the files the fit
 * code is built of, and what that code reads of a file for itself. */
export const fitStamp = (
  root: string,
  files: readonly string[],
  code: FitCode,
  dataFile: Uint8Array,
): string => digest(digest(dataFile), digestFiles(root, files), digestOwn(code)).slice(0, 12)

/** What every row is made from: the files the fit code is built of, without
 * those that count for some rows alone. */
export const rowCode = (
  root: string,
  { files, heroFiles }: Pick<BuiltFitCode, 'files' | 'heroFiles'>,
  code: FitCode,
): string =>
  digest(
    digestFiles(
      root,
      files.filter(
        (file) =>
          !UNIT_FOLDERS.some((folder) => file.startsWith(folder)) && !heroFiles.includes(file),
      ),
    ),
    digestOwn(code),
  )

/** The digest of each hero's own skill file, by the hero's name. */
export const heroCode = (root: string, heroFiles: readonly string[]): Map<string, string> =>
  new Map(heroFiles.map((file) => [basename(file, '.ts'), digestFiles(root, [file])]))

export const readDataFile = (pack: string): Buffer => readFileSync(join(pack, DATA_FILE))

/** Points the app at the pack's fit table when its stamp is this code's and
 * data file's, and at none otherwise, with a line saying why. Returns whether
 * that changed a file of `pack`. */
export async function syncFitTable(
  pack: string,
  root: string,
): Promise<{ changed: boolean; note: string | null }> {
  // The fit code imports the module, which a pack just put in place lacks.
  const added = !existsSync(join(pack, FITS_MODULE)) && writeFitsModule(pack, false)
  const use = (used: boolean, note: string | null = null) => ({
    changed: writeFitsModule(pack, used) || added,
    note,
  })
  // A copy without the data pack has an empty key file, and no data to check.
  const key = join(pack, KEY_FILE)
  if (!existsSync(key) || !readFileSync(key, 'utf8').trim()) return use(false)
  const without = 'so the generator checks fits in the browser'
  const table = join(pack, FITS_FILE)
  if (!existsSync(table)) {
    return use(false, `the pack has no fit table, ${without}; npm run fits makes one`)
  }
  const built = await buildFitCode(root).catch((error: unknown) => {
    const [why] = String(error instanceof Error ? error.message : error).split('\n')
    return `the fit table's code does not build, ${without}: ${why}`
  })
  if (typeof built === 'string') return use(false, built)
  try {
    const dataFile = readDataFile(pack)
    let current = false
    try {
      const code = await loadFitCode(built.file)
      const data = await code.decodeSlData(dataFile)
      const { stamp } = await code.decodeSlFits(readFileSync(table), data)
      current = stamp === fitStamp(root, built.files, code, dataFile)
    } catch {
      // A table made for another data file, or fit code that does not load here.
    }
    if (current) return use(true)
    return use(
      false,
      `the fit table is out of date with the rules, the engine or the PvP data, ${without}; npm run fits makes it again`,
    )
  } finally {
    built.drop()
  }
}
