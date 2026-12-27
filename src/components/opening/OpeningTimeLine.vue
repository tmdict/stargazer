<script setup lang="ts">
/* The steps of the Opening list on a clock: one row per unit in the order they
   act, a numbered mark per step and a bar for as long as a protection lasts. */

import { computed } from 'vue'

import OpeningFace from './OpeningFace.vue'
import { useOpeningWords } from '@/composables/useOpeningWords'
import type { OpeningStep } from '@/lib/opening/engine'
import { useOpeningStore } from '@/stores/opening'

const emit = defineEmits<{ pick: [step: number] }>()

const store = useOpeningStore()
const { text, whenOf, nameOf, imageOf, stateName } = useOpeningWords()

// Where the three parts of the start stand, in percent of the row: before the
// battle, the first turns, then the clock, as far as the last step needs.
const BEFORE = 4
const TURNS = 20
const CLOCK = 34
const LAST_SECOND = 5
// The room a bar's name takes up at most.
const NAME = 18

const seconds = computed(() =>
  Math.max(
    LAST_SECOND,
    ...(store.opening?.steps ?? []).map(({ when }) =>
      typeof when === 'number' ? Math.floor(when) + 1 : 0,
    ),
  ),
)
const second = computed(() => (100 - CLOCK) / seconds.value)
const place = (when: OpeningStep['when']): number =>
  when === 'before' ? BEFORE : when === 'turn' ? TURNS : CLOCK + when * second.value

const ticks = computed(() => [
  { at: BEFORE, label: text('before-short') },
  { at: TURNS, label: text('turns') },
  ...Array.from({ length: seconds.value }, (_, i) => ({
    at: place(i),
    label: text('seconds', { seconds: i }),
  })),
])

interface Bar {
  key: string
  name: string
  from: number
  width: number
  // How it ends within the row: at its time, past the row, or not known.
  end: 'here' | 'past' | 'unknown'
  lane: number
  // How far in its name starts, clear of the marks on it.
  indent: string
}

const rows = computed(() => {
  const steps = store.opening?.steps ?? []
  const units = [...(store.opening?.units ?? [])]
  for (const unit of steps[steps.length - 1]?.board ?? []) {
    if (unit.number > units.length) units.push(unit)
  }
  return units.map((unit) => {
    const bars: Bar[] = []
    // Marks of one moment stand side by side.
    const marks: { number: number; at: number; when: string; beside: number }[] = []
    steps.forEach((step, i) => {
      if (step.unit !== unit.number) return
      const at = place(step.when)
      const beside = marks.filter((mark) => mark.at === at).length
      marks.push({ number: i + 1, at, when: whenOf(step), beside })
    })
    // The last mark a bar's name would run into, or else the bar's own start.
    const nameAfter = (from: number, to: number) =>
      marks.reduce(
        (last, mark) => (mark.at >= from && mark.at < to && mark.at - last.at < NAME ? mark : last),
        { at: from, beside: 0 },
      )
    steps.forEach((step, i) => {
      for (const event of step.events) {
        if (event.kind !== 'protect' || !event.units.includes(unit.number)) continue
        const from = place(step.when)
        const start = typeof step.when === 'number' ? step.when : 0
        const until = event.seconds === null ? null : start + event.seconds
        // What ends a protection early shows only in the boards of later steps.
        const broken = steps
          .slice(i + 1)
          .find(
            ({ when, board }) =>
              (until === null || typeof when !== 'number' || when < until) &&
              !board
                .find(({ number }) => number === unit.number)
                ?.protections.some((held) => held.type === event.type && held.until === until),
          )
        const past = until === null || until > seconds.value
        const width = (broken ? place(broken.when) : past ? 100 : place(until)) - from
        if (!width) continue
        // The marks are on the first bar.
        const mark = bars.length ? { at: from, beside: 0 } : nameAfter(from, from + width)
        bars.push({
          key: `${i}-${event.type}`,
          name: stateName(event.type),
          from,
          width,
          end: broken ? 'here' : until === null ? 'unknown' : past ? 'past' : 'here',
          lane: bars.length,
          indent: `calc(${mark.at - from}% + ${mark.beside} * var(--mark))`,
        })
      }
    })
    return { unit, bars, lanes: Math.max(1, bars.length), marks }
  })
})
</script>

<template>
  <div class="time-line">
    <div class="axis" aria-hidden="true">
      <span v-for="{ at, label } in ticks" :key="at" :style="{ left: `${at}%` }">{{ label }}</span>
    </div>
    <div v-for="{ unit, bars, lanes, marks } in rows" :key="unit.number" class="row">
      <OpeningFace :src="imageOf(unit.id)" :name="nameOf(unit.id)" :team="unit.team" />
      <div class="track" :style="{ '--lanes': lanes }">
        <i
          v-for="{ at } in ticks.slice(2)"
          :key="at"
          class="tick"
          :class="{ zero: at === CLOCK }"
          :style="{ left: `${at}%` }"
        />
        <span
          v-for="bar in bars"
          :key="bar.key"
          class="bar"
          :class="bar.end"
          :style="{
            left: `${bar.from}%`,
            width: `${bar.width}%`,
            '--lane': bar.lane,
            '--indent': bar.indent,
          }"
          >{{ bar.name }}</span
        >
        <button
          v-for="{ number, at, when, beside } in marks"
          :key="number"
          type="button"
          class="mark"
          :class="{ on: store.at === number }"
          :aria-label="`${number} · ${when}`"
          :aria-current="store.at === number ? 'step' : undefined"
          :style="{ left: `${at}%`, '--beside': beside }"
          @click="emit('pick', number)"
        >
          {{ number }}
        </button>
      </div>
    </div>
    <p class="key">
      <span><i class="mark sample">1</i>{{ text('key-step') }}</span>
      <span><i class="bar sample here" />{{ text('key-protection') }}</span>
      <span><i class="bar sample unknown" />{{ text('key-open-end') }}</span>
    </p>
  </div>
</template>

<style scoped>
.time-line {
  --face-room: 48px;
  --mark: 22px;
  margin-top: var(--spacing-md);
}

.axis {
  position: relative;
  height: 22px;
  margin-left: var(--face-room);
  color: var(--color-text-secondary);
  font-size: 0.75rem;
}

.axis span {
  position: absolute;
  transform: translateX(-50%);
  white-space: nowrap;
}

.row {
  display: flex;
  align-items: center;
  border-top: 1px solid var(--color-border-primary);
}

.row > .opening-face {
  margin-right: calc(var(--face-room) - 36px);
}

.track {
  position: relative;
  flex: 1;
  height: calc(16px + var(--lanes) * 26px - 4px);
}

.tick {
  position: absolute;
  inset-block: 0;
  width: 1px;
  background: var(--color-border-primary);
}

.tick.zero {
  width: 2px;
  background: color-mix(in srgb, var(--color-text-secondary) 60%, transparent);
}

.bar {
  --fill: color-mix(in srgb, var(--skill-steel) 58%, transparent);
  position: absolute;
  top: calc(8px + var(--lane, 0) * 26px);
  height: var(--mark);
  box-sizing: border-box;
  /* A percentage here is one of the track, as the places on it are. */
  padding-left: calc(18px + var(--indent, 0px));
  border-radius: 11px 0 0 11px;
  background: var(--fill);
  color: var(--color-text-primary);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: var(--mark);
  white-space: nowrap;
}

.bar.here {
  border-radius: 11px;
}

.bar.unknown {
  background: linear-gradient(90deg, var(--fill) 45%, transparent);
}

.mark {
  position: absolute;
  top: 8px;
  z-index: 1;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: var(--mark);
  height: var(--mark);
  margin-left: calc(var(--mark) * (var(--beside, 0) - 0.5));
  padding: 0;
  border: 2px solid var(--color-bg-primary);
  border-radius: 50%;
  background: var(--color-text-primary);
  color: var(--color-bg-primary);
  font: inherit;
  font-size: 0.7rem;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
}

.mark.on {
  outline: 2.5px solid var(--color-text-primary);
  outline-offset: 1px;
  z-index: 2;
}

.key {
  margin: var(--spacing-md) 0 0;
  color: var(--color-text-secondary);
  font-size: 0.8rem;
  display: flex;
  flex-wrap: wrap;
  gap: 4px var(--spacing-lg);
}

.key > span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.sample {
  position: static;
  margin: 0;
  font-style: normal;
  cursor: default;
}

.bar.sample {
  width: 26px;
  height: 12px;
  padding: 0;
}

@media (max-width: 480px) {
  .axis {
    font-size: 0.65rem;
  }
}
</style>
