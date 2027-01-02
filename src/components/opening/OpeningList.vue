<script setup lang="ts">
/* The Arena tab's Opening list: what each hero does when the battle starts, for
   the formation on the board, in the order it happens. It works the steps out
   again on every change to the formation, and hands them to the board through
   the store. */

import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'

import OpeningFace from './OpeningFace.vue'
import OpeningNumber from './OpeningNumber.vue'
import OpeningSide from './OpeningSide.vue'
import OpeningTimeLine from './OpeningTimeLine.vue'
import SegmentedPicker from '@/components/ui/SegmentedPicker.vue'
import TextParts from '@/components/ui/TextParts.vue'
import { useOpeningWords } from '@/composables/useOpeningWords'
import { isOverlayOpen } from '@/composables/useOverlay'
import { ATTR_SKILL_MODE } from '@/lib/characters/attributes'
import { getCharacterTeam, toBaseHeroId } from '@/lib/characters/character'
import { gridLayout } from '@/lib/mapLookup'
import { playOpening, type PlacedUnit } from '@/lib/opening/engine'
import { OPENING_TABLE } from '@/lib/opening/pack'
import { SKILL_MODES } from '@/lib/skills/skillModes'
import { useGrids } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'
import { useOpeningStore } from '@/stores/opening'
import { isTextField } from '@/utils/keyboard'
import { loadSkillLocale } from '@/utils/skillLocale'
import { viewportHeight } from '@/utils/viewport'

// A step picked here, to be looked at on the board.
const emit = defineEmits<{ pick: [] }>()

const i18n = useI18nStore()
const grids = useGrids()
const store = useOpeningStore()
const { steps: words, notes, text, whenOf, nameOf, imageOf, unitOf } = useOpeningWords()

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
  [formation, () => store.attacker],
  ([placed, attacker]) => {
    store.opening = placed && playOpening({ ...placed, attacker, table: OPENING_TABLE })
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

// The step on show, picked again, goes back to Start.
const showStep = (number: number): void => {
  store.goTo(number === store.at ? 0 : number)
  emit('pick')
}

const root = useTemplateRef<HTMLElement>('root')

// A click beside the steps goes back to Start, as one beside the filters clears them.
// Where the press began counts too: a menu has closed by the time the click that closes
// it gets here, and sliding off a step takes the press back.
const isBeside = (event: Event): boolean =>
  !(event.target as Element).closest('a, button, [role="group"]')
let pressedBeside = false
const onPress = (event: PointerEvent): void => {
  pressedBeside = isBeside(event) && !isOverlayOpen()
}
const onClick = (event: MouseEvent): void => {
  const selectsText = getSelection()?.type === 'Range'
  if (pressedBeside && isBeside(event) && !selectsText) store.toStart()
}

// The arrow keys go through the steps from anywhere on the page that has no use for
// them. Heard on the window, after whatever has the focus had its turn with the key.
const onKeyDown = async (event: KeyboardEvent): Promise<void> => {
  const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key]
  if (!by || !store.open || !store.opening?.steps.length) return
  if (event.defaultPrevented || isOverlayOpen() || isTextField(event.target)) return
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  event.preventDefault()
  store.goTo(store.at + by)
  // A step that has the focus hands it on, so that Enter stays with the one on show,
  // whose own mark says enough without the browser's outline.
  if (!root.value?.querySelector('.step:focus-within, .mark:focus')) return
  await nextTick()
  root.value
    .querySelector<HTMLElement>('[aria-current="step"]')
    ?.focus({ preventScroll: true, focusVisible: false })
}
onMounted(() => window.addEventListener('keydown', onKeyDown))
onUnmounted(() => window.removeEventListener('keydown', onKeyDown))

// Keeps the open step in view in the list's own scroll, never the page's. The first
// one brings what stands above it along.
watch(
  () => store.at,
  async () => {
    await nextTick()
    const row = root.value?.querySelector('.step.on')?.getBoundingClientRect()
    const pane = root.value?.closest('.panel-fill')
    if (!row || !pane) return
    if (store.at === 1) {
      pane.scrollTop = 0
      return
    }
    const { top, bottom } = pane.getBoundingClientRect()
    const below = row.bottom - Math.min(bottom, viewportHeight())
    pane.scrollTop += Math.min(row.top - top, 0) + Math.max(below, 0)
  },
)
</script>

<template>
  <div
    ref="root"
    class="opening-list"
    :class="{ resettable: store.at > 0 }"
    @pointerdown="onPress"
    @click="onClick"
  >
    <div class="head">
      <p class="quiet">{{ text('intro') }}</p>
      <div class="switches">
        <SegmentedPicker small :segments="views" @select="view = $event" />
        <OpeningSide />
      </div>
    </div>
    <template v-if="store.opening?.units.length">
      <OpeningTimeLine v-if="view === 'time'" @pick="showStep" />
      <template v-else>
        <section v-for="{ when, rows } in groups" :key="when">
          <h3>{{ when }}</h3>
          <div
            v-for="{ number, unit } in rows"
            :key="number"
            class="step"
            :class="{ on: store.at === number }"
          >
            <button
              type="button"
              class="open"
              :aria-label="`${number} · ${when}`"
              :aria-current="store.at === number ? 'step' : undefined"
              @click="showStep(number)"
            />
            <OpeningNumber :number :team="unit.team" />
            <OpeningFace :src="imageOf(unit.id)" :name="nameOf(unit.id)" :team="unit.team" />
            <span class="says">
              <span><TextParts :parts="words[number - 1]!.says" /></span>
              <small><TextParts :parts="words[number - 1]!.under" /></small>
            </span>
          </div>
        </section>
      </template>
      <ul v-if="notes.length" class="notes quiet">
        <li v-for="(note, i) in notes" :key="i"><TextParts :parts="note" /></li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.opening-list {
  padding: 0 var(--spacing-2xl) var(--spacing-xl) var(--spacing-lg);
  color: var(--color-text-primary);
}

.resettable {
  cursor: pointer;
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
  position: relative;
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
  padding: 6px 8px;
  border: 1.5px solid transparent;
  border-radius: 8px;
}

/* All of the row opens its step, its border included, but for the skills named in it. */
.open {
  position: absolute;
  inset: -1.5px;
  padding: 0;
  border: 0;
  border-radius: inherit;
  background: none;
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

/* As tall as the pane, so that a click under a short list counts too. */
@media (max-width: 1219px) {
  .opening-list {
    min-height: var(--panel-min-height);
  }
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
