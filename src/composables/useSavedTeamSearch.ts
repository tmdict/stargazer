/* Saved-team search shared by the Saved Teams tab and the Load menu. Two
 * inputs: picks (the tab's pills) and free text. A pick is a hero or an
 * artifact taken from the suggestions, or a piece of text kept as typed.
 * Hero and artifact picks match per lineup, one board's ally or enemy side
 * with its heroes and its artifact, so they never pair across boards or
 * against the opponent. A text term is a text pick or the text being typed,
 * and each one matches by itself: it hits the team's name (any length; the
 * returned pieces mark the hit for highlighting) or, at 2+ characters, a hero
 * or the artifact of such a lineup (heroes through matchCharacterNames, the
 * picker search's multi-locale name index; artifacts by their names in the
 * site languages). A team survives when one lineup fields every hero and
 * artifact pick and every text term hits. Phantimals and companion summons
 * never match. Suggestions are the heroes and artifacts the typed text
 * matches in the lineups of the teams the picks leave, less any whose pick
 * would leave a kept text without its match, so a pick can never empty the
 * list, and the thumbnail rings mark the picked and text-matched ones in
 * them. */

import { computed, onScopeDispose, ref, watch, type ComputedRef, type Ref } from 'vue'

import { matchCharacterNames } from '@/composables/useSkillSearch'
import {
  isStandardHero,
  lineupArtifactKey,
  lineupHeroKey,
  teamPreviewBoards,
  type PreviewArtifact,
} from '@/lib/teams/preview'
import type { SavedTeam } from '@/lib/teams/savedTeam'
import { Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { loadArtifactLocales } from '@/utils/localeLoader'
import { localizedDisplayName } from '@/utils/nameFormatting'
import { findMatch, foldText, markRanges, type TextPiece } from '@/utils/searchHighlight'
import { curatedHeroName } from '@/utils/skillLabels'

export interface SavedTeamSearchResult {
  team: SavedTeam
  // The whole name, with each text term's hit marked.
  name: readonly TextPiece[]
  // lineupHeroKey and lineupArtifactKey keys of what to ring. Present only
  // when the team fields a picked or text-matched hero or artifact. Every
  // other card gets a stable undefined, so typing never re-renders its
  // thumbnails.
  highlights?: ReadonlySet<string>
}

// One board side's heroes and artifact, as fielded.
interface Lineup {
  board: number
  team: Team
  heroes: ReadonlySet<string>
  // Null with no artifact or a retired seasonal one.
  artifact: string | null
}

type FieldedKind = 'hero' | 'artifact'
type SearchKind = FieldedKind | 'text'

// A pick or a suggestion. A hero's or an artifact's slug (an artifact's name)
// comes with its chrome-locale name; a text pick's slug and label are the text
// as typed.
export interface SearchPick {
  kind: SearchKind
  slug: string
  label: string
}

type PickRef = Pick<SearchPick, 'kind' | 'slug'>

// The heroes and artifacts a text term names.
interface FieldedMatches {
  heroes: ReadonlySet<string>
  artifacts: ReadonlySet<string>
}

// `found` is absent below the length at which a term matches heroes and
// artifacts.
interface TextTerm {
  text: string
  found?: FieldedMatches
}

// The list reacts once typing pauses rather than per keystroke: every filter
// pass re-patches a large card grid, and consecutive passes queue into a
// visible stall on mobile.
const DEBOUNCE_MS = 200

// Hero and artifact matching (filter and suggestions) waits for two
// characters so a single letter can't pull in half the list.
const QUERY_MIN = 2

const MAX_SUGGESTIONS = 8

// Shared across consumers and keyed on the immutable data string (updates
// replace the record), so the tab and the menu never decode a record twice.
const lineupCache = new Map<string, readonly Lineup[]>()

let artifactNames: { slug: string; text: string }[] | undefined

// Artifact names exist in the site languages only.
const matchArtifactNames = (query: string): Set<string> => {
  artifactNames ??= Object.entries(loadArtifactLocales()).flatMap(([slug, names]) =>
    Object.values(names).map((text) => ({ slug, text: foldText(text) })),
  )
  const wanted = foldText(query)
  return new Set(artifactNames.filter(({ text }) => text.includes(wanted)).map(({ slug }) => slug))
}

const fields = (lineup: Lineup, { kind, slug }: PickRef): boolean =>
  kind === 'hero' ? lineup.heroes.has(slug) : lineup.artifact === slug

const names = (lineup: Lineup, { heroes, artifacts }: FieldedMatches): boolean =>
  [...lineup.heroes].some((slug) => heroes.has(slug)) ||
  (lineup.artifact !== null && artifacts.has(lineup.artifact))

// Text picks differing only in case or accents are one term, as matching
// ignores both.
const samePick = (a: PickRef, b: PickRef): boolean =>
  a.kind === b.kind &&
  (a.kind === 'text' ? foldText(a.slug) === foldText(b.slug) : a.slug === b.slug)

export function useSavedTeamSearch(teams: () => readonly SavedTeam[]): {
  query: Ref<string>
  picks: ComputedRef<SearchPick[]>
  suggestions: ComputedRef<SearchPick[]>
  results: ComputedRef<SavedTeamSearchResult[]>
  addPick: (pick: PickRef) => void
  removePick: (pick: PickRef) => void
  clear: () => void
} {
  const gameData = useGameDataStore()
  const i18n = useI18nStore()
  const query = ref('')
  const activeQuery = ref('')
  const picked = ref<PickRef[]>([])
  let debounce: ReturnType<typeof setTimeout> | undefined
  watch(query, (value) => {
    clearTimeout(debounce)
    debounce = setTimeout(() => (activeQuery.value = value.trim()), DEBOUNCE_MS)
  })
  onScopeDispose(() => clearTimeout(debounce))

  const labelled = ({ kind, slug }: PickRef): SearchPick => ({
    kind,
    slug,
    label:
      kind === 'hero'
        ? curatedHeroName(slug, i18n.currentLocale)
        : kind === 'artifact'
          ? localizedDisplayName(i18n.t, 'artifact', slug)
          : slug,
  })

  const picks = computed(() => picked.value.map(labelled))
  const fieldedPicks = computed(() => picked.value.filter((pick) => pick.kind !== 'text'))

  const isPicked = (pick: PickRef): boolean => picked.value.some((other) => samePick(other, pick))

  // Bypasses the debounce: text dropped by a pick or a clear must let go of
  // the list at once, not narrow it for one more tick.
  const setQueryNow = (value: string): void => {
    clearTimeout(debounce)
    query.value = value
    activeQuery.value = value
  }

  // A pick also clears the text, so the next term can be typed at once.
  const addPick = (pick: PickRef): void => {
    const slug = pick.kind === 'text' ? pick.slug.trim() : pick.slug
    if (slug && !isPicked({ kind: pick.kind, slug })) {
      picked.value = [...picked.value, { kind: pick.kind, slug }]
    }
    setQueryNow('')
  }

  const removePick = (pick: PickRef): void => {
    picked.value = picked.value.filter((other) => !samePick(other, pick))
  }

  const clear = (): void => {
    picked.value = []
    setQueryNow('')
  }

  const artifactName = (slot: PreviewArtifact): string | null =>
    typeof slot === 'number' ? (gameData.getArtifactById(slot)?.name ?? null) : null

  // Memoized only once the game data is loaded: an early lookup would pin empty
  // lineups.
  const teamLineups = (team: SavedTeam): readonly Lineup[] => {
    const cached = lineupCache.get(team.data)
    if (cached) return cached
    const lineups: Lineup[] = []
    for (const [board, { units, artifacts }] of (teamPreviewBoards(team.data) ?? []).entries()) {
      const sides = new Map<Team, Set<string>>()
      for (const unit of units) {
        if (!isStandardHero(unit)) continue
        const slug = gameData.getCharacterNameById(unit.characterId)
        if (!slug) continue
        const heroes = sides.get(unit.team) ?? new Set<string>()
        heroes.add(slug)
        sides.set(unit.team, heroes)
      }
      for (const [side, slot] of [
        [Team.ALLY, artifacts.ally],
        [Team.ENEMY, artifacts.enemy],
      ] as const) {
        const heroes = sides.get(side) ?? new Set<string>()
        const artifact = artifactName(slot)
        if (heroes.size || artifact) lineups.push({ board, team: side, heroes, artifact })
      }
    }
    if (gameData.dataLoaded) lineupCache.set(team.data, lineups)
    return lineups
  }

  // The lineups fielding every hero and artifact pick; all of them with none.
  const pickedLineups = (team: SavedTeam): readonly Lineup[] => {
    const lineups = teamLineups(team)
    if (fieldedPicks.value.length === 0) return lineups
    return lineups.filter((lineup) => fieldedPicks.value.every((pick) => fields(lineup, pick)))
  }

  // Skips the decode with no such pick, so a name-only search stays cheap.
  const pickFiltered = computed(() =>
    fieldedPicks.value.length === 0
      ? teams()
      : teams().filter((team) => pickedLineups(team).length > 0),
  )

  // Heroes match the site languages' curated names and any warm locale.
  const asTerm = (text: string): TextTerm => ({
    text,
    found:
      text.length >= QUERY_MIN
        ? { heroes: matchCharacterNames(text), artifacts: matchArtifactNames(text) }
        : undefined,
  })

  const hitsIn = (team: SavedTeam, lineups: readonly Lineup[], { text, found }: TextTerm) =>
    findMatch(team.name, text) !== null ||
    (!!found && lineups.some((lineup) => names(lineup, found)))

  const termHits = (team: SavedTeam, term: TextTerm): boolean =>
    hitsIn(team, pickedLineups(team), term)

  const pickedTerms = computed(() =>
    picked.value.filter((pick) => pick.kind === 'text').map((pick) => asTerm(pick.slug)),
  )

  // The teams every pick leaves, before the text being typed narrows them.
  const pickedTeams = computed(() =>
    pickedTerms.value.length === 0
      ? pickFiltered.value
      : pickFiltered.value.filter((team) =>
          pickedTerms.value.every((term) => termHits(team, term)),
        ),
  )

  const collator = computed(() => new Intl.Collator(i18n.currentLocale, { sensitivity: 'base' }))

  // Live rather than debounced: Enter takes the lit suggestion, so the list
  // must reflect the text at the moment of the keystroke. Prefix hits on the
  // chrome name lead; the rest follow in collation order.
  const suggestions = computed<SearchPick[]>(() => {
    const q = query.value.trim()
    if (q.length < QUERY_MIN) return []
    const heroes = matchCharacterNames(q)
    const artifacts = matchArtifactNames(q)
    const pool = new Map<string, PickRef>()
    for (const team of pickedTeams.value) {
      const lineups = pickedLineups(team)
      // A pick narrows the lineups a kept text finds its hero or artifact in.
      const offer = (pick: PickRef): void => {
        const key = `${pick.kind}:${pick.slug}`
        if (pool.has(key) || isPicked(pick)) return
        const left = lineups.filter((lineup) => fields(lineup, pick))
        if (pickedTerms.value.every((term) => hitsIn(team, left, term))) pool.set(key, pick)
      }
      for (const lineup of lineups) {
        for (const slug of lineup.heroes) if (heroes.has(slug)) offer({ kind: 'hero', slug })
        if (lineup.artifact && artifacts.has(lineup.artifact)) {
          offer({ kind: 'artifact', slug: lineup.artifact })
        }
      }
    }
    const wanted = foldText(q)
    const rank = (pick: SearchPick): number => (foldText(pick.label).startsWith(wanted) ? 0 : 1)
    return [...pool.values()]
      .map(labelled)
      .sort((a, b) => rank(a) - rank(b) || collator.value.compare(a.label, b.label))
      .slice(0, MAX_SUGGESTIONS)
  })

  const typedTerm = computed(() => (activeQuery.value ? asTerm(activeQuery.value) : undefined))

  const terms = computed(() =>
    typedTerm.value ? [...pickedTerms.value, typedTerm.value] : pickedTerms.value,
  )

  // A card's ring keys, memoized until the picks or the matches change: a
  // sort or filter pass hands each card the same set, so its thumbnail
  // doesn't re-render.
  const ringsFor = computed(() => {
    const ringed = (kind: FieldedKind, key: keyof FieldedMatches): Set<string> =>
      new Set([
        ...fieldedPicks.value.filter((pick) => pick.kind === kind).map((pick) => pick.slug),
        ...terms.value.flatMap(({ found }) => [...(found?.[key] ?? [])]),
      ])
    const heroes = ringed('hero', 'heroes')
    const artifacts = ringed('artifact', 'artifacts')
    const memo = new Map<string, ReadonlySet<string>>()
    return (team: SavedTeam): ReadonlySet<string> => {
      const cached = memo.get(team.data)
      if (cached) return cached
      const rings = new Set<string>()
      for (const { board, team: side, heroes: fielded, artifact } of pickedLineups(team)) {
        for (const slug of fielded) {
          if (heroes.has(slug)) rings.add(lineupHeroKey(board, side, slug))
        }
        if (artifact && artifacts.has(artifact)) rings.add(lineupArtifactKey(board, side))
      }
      memo.set(team.data, rings)
      return rings
    }
  })

  // Picks narrow first; the typed text then keeps a card on a name hit or a
  // hero or artifact hit in a picked lineup. Input order is preserved. A
  // name-matched team still rings the heroes and artifacts its terms name.
  const results = computed<SavedTeamSearchResult[]>(() => {
    const typed = typedTerm.value
    const kept = typed
      ? pickedTeams.value.filter((team) => termHits(team, typed))
      : pickedTeams.value
    const texts = terms.value.map(({ text }) => text)
    const rings = fieldedPicks.value.length > 0 || terms.value.some(({ found }) => found)
    return kept.map((team) => {
      const hits = texts.flatMap((text) => findMatch(team.name, text) ?? [])
      const ringed = rings ? ringsFor.value(team) : undefined
      return {
        team,
        name: markRanges(team.name, hits),
        highlights: ringed?.size ? ringed : undefined,
      }
    })
  })

  return { query, picks, suggestions, results, addPick, removePick, clear }
}
