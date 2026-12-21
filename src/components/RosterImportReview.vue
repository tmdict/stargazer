<script setup lang="ts">
/* The roster import's review: every hero the screenshots give, those to check
   first and then the ones read surely. A hero is one cell, its edits applying
   to every card of it (the same card seen in several screenshots). A hero
   whose cards disagree on its levels, repeat with an unsure card, or stand
   twice in one screenshot is a group instead: what it asks, then each card,
   named by its screenshot and slot, with its levels and a button that takes
   that card alone for another hero. A repeat is settled in one go, every card
   taken as the hero, unless two of them share a screenshot, where one must be
   someone else. Cards no hero is taken for come first, then the groups. A
   cell's name opens the hero picker with the reader's candidates pinned. Every
   edit is emitted for the import's plan to apply. A card to check whose level
   the pill changes keeps its hero to check for the rest of the review. Heroes
   to check that ask only the same levels are one question, answered for all of
   them at once, or opened to be answered one by one. */

import { computed, ref } from 'vue'

import ImportCellGrid from '@/components/import/ImportCellGrid.vue'
import ImportCellPlaced from '@/components/import/ImportCellPlaced.vue'
import ImportCellState from '@/components/import/ImportCellState.vue'
import ImportHeroCell from '@/components/import/ImportHeroCell.vue'
import ImportHeroPicker from '@/components/import/ImportHeroPicker.vue'
import UpgradeIconText from '@/components/ui/UpgradeIconText.vue'
import UpgradePill from '@/components/ui/UpgradePill.vue'
import type { ShotRef } from '@/composables/useImportShotList'
import type { RosterImportShot } from '@/composables/useRosterImport'
import { useUnitLabels } from '@/composables/useUnitLabels'
import {
  changedKinds,
  UPGRADE_KINDS,
  type UpgradeKind,
  type UpgradeLevels,
} from '@/lib/characters/upgradeLevels'
import { compareCharacters } from '@/lib/filterOrder'
import {
  levelReading,
  type CellState,
  type ReviewedCard,
  type ReviewPart,
} from '@/lib/import/review'
import {
  levelQuestions,
  type EntryIssue,
  type RosterEntry,
  type RosterImportPlan,
} from '@/lib/rosterImport'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'

const { plan, shots } = defineProps<{
  plan: RosterImportPlan
  shots: readonly RosterImportShot[]
}>()

const emit = defineEmits<{
  setHero: [cards: ShotRef[], characterId: number | null]
  setLevel: [cards: ShotRef[], field: 'paragon' | 'refinement', level: number]
  confirmAll: []
}>()

const gameData = useGameDataStore()
const i18n = useI18nStore()
const { heroName, heroImage } = useUnitLabels()

// One cell of the review: a hero (several cards as one) or one card.
interface CellView {
  key: string
  cards: ReviewedCard[]
  characterId: number | null
  paragon: number
  refinement: number
  state: CellState
  doubtful: ReviewPart[]
  asked: ReviewPart[]
  edited: boolean
  // The screenshot and slot, when the cell is one card of several.
  where: string | null
}

// A hero with an issue: its cards, and those a repeat takes as the hero in one
// go, none while two cards share a screenshot.
interface GroupView {
  characterId: number
  issues: EntryIssue[]
  // An issue other than a repeat holds back Save.
  blocking: boolean
  cells: CellView[]
  unsure: ReviewedCard[]
}

const PARTS: readonly ReviewPart[] = ['hero', 'paragon', 'refinement']

const doubtfulLevels = (cell: CellView) =>
  UPGRADE_KINDS.filter((level) => cell.doubtful.includes(level))

const refs = (cards: readonly ReviewedCard[]): ShotRef[] =>
  cards.map(({ shotId, key }) => ({ shotId, key }))

const cardKey = ({ shotId, key }: ShotRef): string => `${shotId}:${key}`

const cardImage = (card: ReviewedCard): string =>
  shots.find((s) => s.id === card.shotId)?.cards[card.key] ?? ''

const shotName = (shotId: string): string => shots.find((s) => s.id === shotId)?.name ?? ''

// A cell per card, named by its screenshot and slot, for cards to be told apart.
const cardCells = (cards: readonly ReviewedCard[]): CellView[] =>
  cards.map((card) => ({
    key: cardKey(card),
    cards: [card],
    characterId: card.characterId,
    paragon: card.paragon,
    refinement: card.refinement,
    state: card.state,
    doubtful: card.doubtful,
    asked: card.asked,
    edited: card.edited,
    where: `${shotName(card.shotId)} · ${card.key.toUpperCase()}`,
  }))

// One cell for all of a hero's cards, the first one shown, its state the first
// left to check and its doubts and asked parts those of any card.
const heroCell = (cards: ReviewedCard[]): CellView => {
  const first = cards[0]!
  return {
    key: cardKey(first),
    cards,
    characterId: first.characterId,
    paragon: first.paragon,
    refinement: first.refinement,
    state: cards.find((c) => c.state !== 'sure')?.state ?? 'sure',
    doubtful: PARTS.filter((part) => cards.some((c) => c.doubtful.includes(part))),
    asked: PARTS.filter((part) => cards.some((c) => c.asked.includes(part))),
    edited: cards.some((c) => c.edited),
    where: null,
  }
}

const heroOrder = (a: number, b: number): number => {
  const first = gameData.getCharacterById(a)
  const second = gameData.getCharacterById(b)
  return first && second ? compareCharacters(first, second) : a - b
}

const byHeroOrder = <T extends { characterId: number }>(entries: T[]): T[] =>
  [...entries].sort((a, b) => heroOrder(a.characterId, b.characterId))

const unnamed = computed(() => cardCells(plan.unnamed))
const groups = computed(() =>
  byHeroOrder(plan.entries.filter((e) => e.issues.length)).map((e): GroupView => ({
    characterId: e.characterId,
    issues: e.issues,
    blocking: e.issues.some((issue) => issue !== 'repeat'),
    cells: cardCells(e.cards),
    unsure: e.issues.includes('twice') ? [] : e.cards.filter((c) => c.doubtful.includes('hero')),
  })),
)

/* The cards whose level the pill changed while their hero was to check. The
   pill's picker stays open for a second pick, and the first settles the level's
   doubt, so a hero filed under the ones read surely at once would leave with
   its picker, which closes when the card moves. */
const stayed = ref(new Set<string>())
const listedFirst = (e: RosterEntry): boolean =>
  e.check || e.cards.some((c) => stayed.value.has(cardKey(c)))

const checked = computed(() =>
  byHeroOrder(plan.entries.filter((e) => listedFirst(e) && !e.issues.length)),
)
const toCheck = computed(() => checked.value.map((e) => heroCell(e.cards)))
const sure = computed(() =>
  byHeroOrder(plan.entries.filter((e) => !listedFirst(e))).map((e) => heroCell(e.cards)),
)

// Heroes to check that ask the same about their levels, as one question. "No"
// opens a question's heroes to be answered one by one: those heroes stay out of
// every question, and heroes a later screenshot adds are asked together.
interface QuestionView {
  key: string
  parts: UpgradeKind[]
  cells: CellView[]
}

const opened = ref(new Set<number>())

const questions = computed((): QuestionView[] =>
  levelQuestions(checked.value.filter((e) => !opened.value.has(e.characterId))).map(
    ({ key, parts, entries }) => ({ key, parts, cells: entries.map((e) => heroCell(e.cards)) }),
  ),
)

const openQuestion = ({ cells }: QuestionView): void => {
  for (const cell of cells) if (cell.characterId !== null) opened.value.add(cell.characterId)
}

const unasked = computed(() => {
  const asked = new Set(questions.value.flatMap((q) => q.cells.map((cell) => cell.key)))
  return toCheck.value.filter((cell) => !asked.has(cell.key))
})

const questionText = ({ parts, cells }: QuestionView): string =>
  i18n.t('app.roster-import-all-these', {
    count: cells.length,
    levels: parts.map((part) => levelReading(part, cells[0]![part], i18n.t)).join(', '),
  })

const answerAll = ({ parts, cells }: QuestionView): void => {
  for (const cell of cells)
    for (const part of parts) emit('setLevel', refs(cell.cards), part, cell[part])
}

const ISSUE_TAG: Record<EntryIssue, string> = {
  repeat: 'app.roster-import-same-hero',
  levels: 'app.roster-import-levels-differ',
  twice: 'app.roster-import-read-twice',
}

const ISSUE_TEXT: Record<EntryIssue, string> = {
  repeat: 'app.roster-import-repeat',
  levels: 'app.roster-import-levels',
  twice: 'app.roster-import-twice',
}

// The picker follows the card it opened on, so a screenshot read while it is
// open, which can reorder or regroup that hero's cards, never loses its cell.
const picker = ref<{ card: ShotRef; position: { x: number; y: number } } | null>(null)

const holds = (cell: CellView, card: ShotRef): boolean =>
  cell.cards.some((c) => c.shotId === card.shotId && c.key === card.key)

const pickerCell = computed(() => {
  const card = picker.value?.card
  if (!card) return null
  return (
    [
      ...unnamed.value,
      ...groups.value.flatMap((group) => group.cells),
      ...toCheck.value,
      ...sure.value,
    ].find((cell) => holds(cell, card)) ?? null
  )
})

const togglePicker = (cell: CellView, event: MouseEvent): void => {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const open = picker.value
  picker.value =
    open && holds(cell, open.card)
      ? null
      : { card: refs(cell.cards)[0]!, position: { x: rect.left, y: rect.bottom + 4 } }
}

const setPicked = (characterId: number | null): void => {
  const cell = pickerCell.value
  picker.value = null
  if (cell) emit('setHero', refs(cell.cards), characterId)
}

// What a hero cell is given and what its edits emit, in whichever grid it stands.
const cellProps = (cell: CellView) => ({
  card: cardImage(cell.cards[0]!),
  characterId: cell.characterId,
  paragon: cell.paragon,
  refinement: cell.refinement,
  state: cell.state,
  doubtful: cell.doubtful,
  asked: cell.asked,
  edited: cell.edited,
  open: pickerCell.value?.key === cell.key,
})

// A tier picked is the one answer: the stars the picker fits to it are no answer,
// and stay asked wherever the reading does not settle them.
const setCellLevels = (cell: CellView, next: UpgradeLevels): void => {
  const [kind] = changedKinds(cell, next)
  if (kind) emit('setLevel', refs(cell.cards), kind, next[kind])
}

// The level a cell shows, picked in its pill's picker, confirms it when asked.
const confirmHeld = (cell: CellView, kind: UpgradeKind): void => {
  if (cell.doubtful.includes(kind)) emit('setLevel', refs(cell.cards), kind, cell[kind])
}

// A confirm button gives the level the cell shows, the pill another one.
const setLevel = (cell: CellView, field: UpgradeKind, level: number): void => {
  const checked = toCheck.value.some((c) => c.key === cell.key)
  if (checked && level !== cell[field]) {
    for (const card of cell.cards) stayed.value.add(cardKey(card))
  }
  emit('setLevel', refs(cell.cards), field, level)
}

const cellOn = (cell: CellView) => ({
  pick: (event: MouseEvent) => togglePicker(cell, event),
  hero: (characterId: number) => emit('setHero', refs(cell.cards), characterId),
  paragon: (level: number) => setLevel(cell, 'paragon', level),
  refinement: (level: number) => setLevel(cell, 'refinement', level),
})

// The modal stops clicks before they reach the document, where the popup's
// own click-outside listens, so a tap elsewhere in the review closes it.
const closePicker = (event: MouseEvent): void => {
  if ((event.target as HTMLElement).closest('.cell-name, .group-pick')) return
  picker.value = null
}
</script>

<template>
  <div class="roster-review" @click="closePicker">
    <template v-if="unnamed.length || groups.length || toCheck.length">
      <div class="group-head">
        <span class="group-label">{{ i18n.t('app.roster-import-check-first') }}</span>
        <ImportCellState
          v-if="plan.confirmable.length"
          state="review"
          @confirm="emit('confirmAll')"
        >
          {{ i18n.t('app.roster-import-confirm-all', { count: plan.confirmable.length }) }}
        </ImportCellState>
      </div>
      <ImportCellGrid v-if="unnamed.length" notes>
        <ImportCellPlaced v-for="cell in unnamed" :key="cell.key">
          <template #default>
            <ImportHeroCell v-bind="cellProps(cell)" v-on="cellOn(cell)" />
          </template>
          <template #notes>
            <span class="where">{{ cell.where }}</span>
          </template>
        </ImportCellPlaced>
      </ImportCellGrid>
      <section
        v-for="group in groups"
        :key="group.characterId"
        class="hero-group"
        :class="{ blocking: group.blocking }"
      >
        <div class="hero-group-head">
          <img class="hero-group-portrait" :src="heroImage(group.characterId)" alt="" />
          <div class="hero-group-text">
            <span class="hero-group-name">{{ heroName(group.characterId) }}</span>
            <span v-for="issue in group.issues" :key="issue" class="note">
              <span class="tag" :class="{ blocking: issue !== 'repeat' }">
                {{ i18n.t(ISSUE_TAG[issue]) }}
              </span>
              {{ i18n.t(ISSUE_TEXT[issue]) }}
            </span>
          </div>
          <ImportCellState
            v-if="group.unsure.length"
            state="review"
            @confirm="emit('setHero', refs(group.unsure), group.characterId)"
          >
            {{
              i18n.t('app.roster-import-all-are', {
                count: group.cells.length,
                hero: heroName(group.characterId),
              })
            }}
          </ImportCellState>
        </div>
        <ImportCellGrid>
          <div v-for="cell in group.cells" :key="cell.key" class="group-card">
            <img class="group-card-image" :src="cardImage(cell.cards[0]!)" alt="" />
            <span class="where">{{ cell.where }}</span>
            <div class="group-card-meta">
              <UpgradePill
                :paragon="cell.paragon"
                :refinement="cell.refinement"
                editable
                keep-on-leave
                @levels="setCellLevels(cell, $event)"
                @held="confirmHeld(cell, $event)"
              />
              <ImportCellState v-if="cell.doubtful.includes('hero')" state="review" />
              <ImportCellState v-else-if="cell.edited && !cell.doubtful.length" state="edited" />
              <ImportCellState
                v-for="part in doubtfulLevels(cell)"
                :key="part"
                state="review"
                :reading="levelReading(part, cell[part], i18n.t)"
                compact
                @confirm="emit('setLevel', refs(cell.cards), part, cell[part])"
              />
            </div>
            <button
              type="button"
              class="group-pick"
              :class="{ open: pickerCell?.key === cell.key }"
              @click="togglePicker(cell, $event)"
            >
              {{ i18n.t('app.roster-import-not-hero', { hero: heroName(group.characterId) }) }}
            </button>
          </div>
        </ImportCellGrid>
      </section>
      <section v-for="question in questions" :key="question.key" class="hero-group">
        <div class="hero-group-head">
          <span class="hero-group-text hero-group-name">
            <UpgradeIconText :text="questionText(question)" />
          </span>
          <ImportCellState state="review" @confirm="answerAll(question)">
            {{ i18n.t('app.roster-import-yes-all', { count: question.cells.length }) }}
          </ImportCellState>
          <button type="button" class="question-open" @click="openQuestion(question)">
            {{ i18n.t('app.roster-import-one-by-one') }}
          </button>
        </div>
        <ImportCellGrid>
          <div v-for="cell in question.cells" :key="cell.key" class="group-card">
            <img class="group-card-image" :src="cardImage(cell.cards[0]!)" alt="" />
            <span class="where">{{ heroName(cell.characterId) }}</span>
          </div>
        </ImportCellGrid>
      </section>
      <ImportCellGrid v-if="unasked.length">
        <ImportHeroCell
          v-for="cell in unasked"
          :key="cell.key"
          v-bind="cellProps(cell)"
          v-on="cellOn(cell)"
        />
      </ImportCellGrid>
    </template>

    <template v-if="sure.length">
      <div class="group-label">{{ i18n.t('app.roster-import-read-surely') }}</div>
      <ImportCellGrid>
        <ImportHeroCell
          v-for="cell in sure"
          :key="cell.key"
          v-bind="cellProps(cell)"
          v-on="cellOn(cell)"
        />
      </ImportCellGrid>
    </template>

    <ImportHeroPicker
      v-if="picker && pickerCell"
      :position="picker.position"
      :candidates="pickerCell.cards[0]!.cell.candidates"
      :removable="pickerCell.characterId !== null"
      @pick="setPicked"
      @close="picker = null"
    />
  </div>
</template>

<style scoped>
.roster-review {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.group-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-sm);
}

.hero-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm);
  border: 1px solid var(--import-warn);
  border-radius: var(--radius-large);
  background: var(--import-warn-tint);
}

.hero-group.blocking {
  border-color: var(--import-bad);
  background: var(--import-bad-tint);
}

.hero-group-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-sm);
}

.hero-group-portrait {
  width: 40px;
  aspect-ratio: 74 / 104;
  object-fit: cover;
  border-radius: var(--radius-medium);
}

.hero-group-text {
  display: flex;
  flex: 1 1 200px;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.hero-group-name {
  font-weight: 700;
}

.question-open {
  padding: 4px 10px;
  border: 1px solid var(--import-border);
  border-radius: var(--radius-medium);
  background: var(--import-surface);
  color: var(--import-text);
  font: inherit;
  font-size: 0.85rem;
  cursor: pointer;
  transition:
    border-color var(--transition-fast),
    color var(--transition-fast);
}

.question-open:hover,
.question-open:focus-visible {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.group-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding: 6px;
  border: 1px solid var(--import-border);
  border-radius: var(--radius-large);
  background: var(--import-surface);
}

/* A group's cards are told apart by their screenshots, whose names differ at
   the end. */
.group-card .where {
  white-space: normal;
  overflow-wrap: anywhere;
}

.group-card-image {
  display: block;
  width: 100%;
  aspect-ratio: 74 / 104;
  object-fit: cover;
  border-radius: var(--radius-medium);
  background: rgba(0, 0, 0, 0.35);
}

.group-card-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.group-pick {
  width: 100%;
  margin-top: auto;
  padding: 4px 6px;
  border: 1px solid var(--import-border);
  border-radius: var(--radius-medium);
  background: var(--import-surface);
  color: var(--import-text);
  font: inherit;
  font-size: 0.78rem;
  text-align: left;
  overflow-wrap: break-word;
  cursor: pointer;
  transition:
    border-color var(--transition-fast),
    color var(--transition-fast);
}

.group-pick:hover,
.group-pick:focus-visible,
.group-pick.open {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

@media (pointer: coarse) {
  .group-pick {
    padding: 8px 6px;
  }
}

.tag {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--import-warn);
}

.tag.blocking {
  color: var(--import-bad);
}

.where {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.72rem;
  color: var(--import-text-dim);
}
</style>
