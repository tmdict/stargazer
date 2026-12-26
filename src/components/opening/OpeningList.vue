<script setup lang="ts">
/* The Arena tab's Opening list: what each hero does when the battle starts, for
   the formation on the board, in the order it happens. It loads the opening
   table, works the steps out again on every change to the formation, and hands
   them to the board through the store. */

import { computed, nextTick, ref, shallowRef, useTemplateRef, watch } from 'vue'

import OpeningFace from './OpeningFace.vue'
import OpeningNumber from './OpeningNumber.vue'
import OpeningSide from './OpeningSide.vue'
import OpeningTimeLine from './OpeningTimeLine.vue'
import SegmentedPicker from '@/components/ui/SegmentedPicker.vue'
import TextParts from '@/components/ui/TextParts.vue'
import { useOpeningWords } from '@/composables/useOpeningWords'
import { ATTR_SKILL_MODE } from '@/lib/characters/attributes'
import { getCharacterTeam, toBaseHeroId } from '@/lib/characters/character'
import { TOTO_SITE_URL } from '@/lib/guide'
import { gridLayout } from '@/lib/mapLookup'
import { playOpening, type PlacedUnit } from '@/lib/opening/engine'
import { loadOpeningTable } from '@/lib/opening/pack'
import { readOpeningTable, type OpeningTable } from '@/lib/opening/table'
import { SKILL_MODES } from '@/lib/skills/skillModes'
import { useGrids } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'
import { useOpeningStore } from '@/stores/opening'
import { loadSkillLocale } from '@/utils/skillLocale'
import { viewportHeight } from '@/utils/viewport'

// A step picked here, to be looked at on the board.
const emit = defineEmits<{ pick: [] }>()

const i18n = useI18nStore()
const grids = useGrids()
const store = useOpeningStore()
const { steps: words, notes, text, whenOf, nameOf, imageOf, unitOf } = useOpeningWords()

const table = shallowRef<OpeningTable | null>(null)
const failed = ref(false)
loadOpeningTable()
  .then((heroes) => (table.value = readOpeningTable(heroes).table))
  .catch(() => (failed.value = true))

// The skills' names. Without them a step still says what happens.
watch(
  () => i18n.currentLocale,
  (lang) => void loadSkillLocale(lang).catch(() => {}),
  { immediate: true },
)

const formation = computed(() => {
  const ctx = grids.active
  if (!store.open || !ctx) return null
  const units = [...ctx.placements].flatMap(([tile, id]): PlacedUnit[] => {
    const team = getCharacterTeam(ctx.grid, tile)
    if (team === undefined) return []
    const mode = SKILL_MODES[toBaseHeroId(id)]?.modes[ctx.getAttr(team, id, ATTR_SKILL_MODE)]?.name
    return [{ id, team, tile, ...(mode && { mode }) }]
  })
  return { map: gridLayout(ctx.grid).config, units }
})
watch(
  [formation, table, () => store.attacker],
  ([placed, heroes, attacker]) => {
    store.opening = placed && heroes ? playOpening({ ...placed, attacker, table: heroes }) : null
  },
  { immediate: true },
)

const view = ref<'list' | 'time'>('list')
const views = computed(() => [
  { key: 'list' as const, label: text('list'), selected: view.value === 'list' },
  { key: 'time' as const, label: text('time-line'), selected: view.value === 'time' },
])

const groups = computed(() => {
  const found: { when: string; rows: { number: number; unit: ReturnType<typeof unitOf> }[] }[] = []
  store.opening?.steps.forEach((step, i) => {
    const when = whenOf(step)
    if (found[found.length - 1]?.when !== when) found.push({ when, rows: [] })
    found[found.length - 1]!.rows.push({ number: i + 1, unit: unitOf(step.unit) })
  })
  return found
})

const showStep = (number: number): void => {
  store.goTo(number)
  emit('pick')
}

// Keeps the open step in view in the list's own scroll, never the page's.
const root = useTemplateRef<HTMLElement>('root')
watch(
  () => store.at,
  async () => {
    await nextTick()
    const row = root.value?.querySelector('[aria-current]')?.getBoundingClientRect()
    const pane = root.value?.closest('.panel-fill')
    if (!row || !pane) return
    const { top, bottom } = pane.getBoundingClientRect()
    const below = row.bottom - Math.min(bottom, viewportHeight())
    pane.scrollTop += Math.min(row.top - top, 0) + Math.max(below, 0)
  },
)
</script>

<template>
  <div ref="root" class="opening-list">
    <div class="head">
      <p class="quiet">{{ text('intro') }}</p>
      <div class="switches">
        <SegmentedPicker small :segments="views" @select="view = $event" />
        <OpeningSide />
      </div>
    </div>
    <p v-if="failed">{{ text('failed') }}</p>
    <template v-else-if="store.opening?.units.length">
      <OpeningTimeLine v-if="view === 'time'" @pick="showStep" />
      <template v-else>
        <section v-for="{ when, rows } in groups" :key="when">
          <h3>{{ when }}</h3>
          <button
            v-for="{ number, unit } in rows"
            :key="number"
            type="button"
            class="step"
            :class="{ on: store.at === number }"
            :aria-current="store.at === number ? 'step' : undefined"
            @click="showStep(number)"
          >
            <OpeningNumber :number="unit.number" :team="unit.team" />
            <OpeningFace :src="imageOf(unit.id)" :name="nameOf(unit.id)" :team="unit.team" />
            <span class="says">
              <span><TextParts :parts="words[number - 1]!.says" /></span>
              <small><TextParts :parts="words[number - 1]!.under" /></small>
            </span>
          </button>
        </section>
      </template>
      <ul v-if="notes.length" class="notes quiet">
        <li v-for="(note, i) in notes" :key="i"><TextParts :parts="note" /></li>
      </ul>
    </template>
    <p class="credit">
      <a :href="TOTO_SITE_URL" target="_blank" rel="noopener noreferrer">{{
        i18n.t('app.hd-lab-credit')
      }}</a>
    </p>
  </div>
</template>

<style scoped>
.opening-list {
  padding: 0 var(--spacing-2xl) var(--spacing-xl) var(--spacing-lg);
  color: var(--color-text-primary);
}

.quiet {
  color: var(--color-text-secondary);
  font-size: 0.9rem;
  line-height: 1.45;
}

.head {
  display: flex;
  gap: var(--spacing-lg);
  align-items: flex-start;
  justify-content: space-between;
}

.head p {
  margin: 0;
}

.switches {
  display: flex;
  flex: none;
  gap: var(--spacing-sm);
}

h3 {
  margin: var(--spacing-lg) 0 4px;
  color: var(--color-text-secondary);
  font-size: 0.9rem;
  font-weight: 600;
}

.step {
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
  width: 100%;
  padding: 6px 8px;
  border: 1.5px solid transparent;
  border-radius: 8px;
  background: none;
  color: var(--color-text-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.step.on {
  border-color: color-mix(in srgb, var(--color-text-primary) 45%, transparent);
  background: color-mix(in srgb, var(--color-text-primary) 7%, transparent);
}

@media (hover: hover) {
  .step:hover:not(.on) {
    background: color-mix(in srgb, var(--color-text-primary) 4%, transparent);
  }
}

.says {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-size: 0.95rem;
  line-height: 1.35;
}

small {
  color: var(--color-text-secondary);
  font-size: 0.8rem;
}

.notes {
  margin: var(--spacing-lg) 0 0;
  padding: 0;
  list-style: none;
}

.notes li {
  margin: 4px 0;
  font-size: inherit;
}

.credit {
  margin: var(--spacing-lg) 0 0;
  font-size: 0.8rem;
}

.credit a {
  color: var(--color-text-secondary);
}

@media (max-width: 768px) {
  .opening-list {
    padding: var(--spacing-md);
  }

  .head {
    flex-direction: column;
    gap: var(--spacing-sm);
  }
}
</style>
