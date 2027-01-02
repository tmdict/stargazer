<script setup lang="ts">
/* The steps of the Opening list from left to right: one row per unit in the order they
   act, a numbered mark per step and a bar for as long as a protection or a control
   effect lasts. */

import { computed } from 'vue'

import OpeningFace from './OpeningFace.vue'
import { useOpeningWords } from '@/composables/useOpeningWords'
import { useOpeningStore } from '@/stores/opening'

const emit = defineEmits<{ pick: [step: number] }>()

const store = useOpeningStore()
const { text, whenOf, nameOf, imageOf, stateName, hindranceName } = useOpeningWords()

const steps = computed(() => store.opening?.steps ?? [])

// A part is as wide as its steps, but counts as at least this share of them all, which
// leaves room for its heading.
const LEAST_SHARE = 0.27

const parts = computed(() => {
  const found: { label: string; count: number }[] = []
  for (const step of steps.value) {
    const label = whenOf(step)
    if (found[found.length - 1]?.label !== label) found.push({ label, count: 0 })
    found[found.length - 1]!.count++
  }
  const shares = found.map(({ count }) => Math.max(count, steps.value.length * LEAST_SHARE))
  const sum = shares.reduce((total, share) => total + share, 0)
  let end = 0
  return found.map(({ label, count }, i) => {
    const from = end
    const width = (shares[i]! / sum) * 100
    end += width
    return { label, count, from, width }
  })
})

// Where each step's column begins, in percent of the row.
const columns = computed(() =>
  parts.value.flatMap(({ count, from, width }) =>
    Array.from({ length: count }, (_, i) => from + (width * i) / count),
  ),
)
const columnOf = (step: number): number => columns.value[step] ?? 100

// The middle of a step's column.
const place = (step: number): number => (columnOf(step) + columnOf(step + 1)) / 2

// From where on a bar has no room for its name, in percent of the row.
const LATE = 78

type Effect = 'protection' | 'control'

interface Bar {
  key: string
  name: string
  effect: Effect
  from: number
  width: number
  // Still there after the last step.
  stays: boolean
  // Too near the end of the row for its name, which stands before it.
  late: boolean
  lane: number
}

const rows = computed(() => {
  const units = [...(store.opening?.units ?? [])]
  for (const unit of steps.value[steps.value.length - 1]?.board ?? []) {
    if (unit.number > units.length) units.push(unit)
  }
  return units.map((unit) => {
    const marks = steps.value.flatMap((step, i) =>
      step.unit === unit.number ? [{ number: i + 1, at: place(i), when: whenOf(step) }] : [],
    )
    // What is on the unit at each step, by its name.
    const held = steps.value.map((step) => {
      const own = step.board.find(({ number }) => number === unit.number)
      return new Map<string, Effect>([
        ...(own?.protections ?? []).map(({ type }) => [stateName(type), 'protection'] as const),
        ...(own?.hindrances ?? []).map((one) => [hindranceName(one), 'control'] as const),
      ])
    })
    const bars: Bar[] = []
    held.forEach((effects, i) => {
      for (const [name, effect] of effects) {
        if (held[i - 1]?.has(name)) continue
        const over = held.findIndex((later, at) => at > i && !later.has(name))
        const until = over < 0 ? steps.value.length : over
        const from = place(i)
        bars.push({
          key: `${i}-${name}`,
          name,
          effect,
          from,
          width: columnOf(until) - from,
          stays: over < 0,
          late: from > LATE,
          lane: bars.length + Math.min(marks.length, 1),
        })
      }
    })
    return { unit, bars, lanes: Math.max(bars.length + Math.min(marks.length, 1), 1), marks }
  })
})
</script>

<template>
  <div class="time-line">
    <div class="axis" aria-hidden="true">
      <span v-for="{ label, width } in parts" :key="label" :style="{ width: `${width}%` }">{{
        label
      }}</span>
    </div>
    <div v-for="{ unit, bars, lanes, marks } in rows" :key="unit.number" class="row">
      <OpeningFace :src="imageOf(unit.id)" :name="nameOf(unit.id)" :team="unit.team" />
      <div class="track" :style="{ '--lanes': lanes }">
        <i
          v-for="{ label, from } in parts"
          :key="label"
          class="tick"
          :style="{ left: `${from}%` }"
        />
        <span
          v-for="bar in bars"
          :key="bar.key"
          class="bar"
          :class="[bar.effect, { stays: bar.stays, late: bar.late }]"
          :style="{ left: `${bar.from}%`, width: `${bar.width}%`, '--lane': bar.lane }"
          ><span>{{ bar.name }}</span></span
        >
        <button
          v-for="{ number, at, when } in marks"
          :key="number"
          type="button"
          class="mark"
          :class="{ on: store.at === number }"
          :aria-label="`${number} · ${when}`"
          :aria-current="store.at === number ? 'step' : undefined"
          :style="{ left: `${at}%` }"
          @click="emit('pick', number)"
        >
          {{ number }}
        </button>
      </div>
    </div>
    <p class="key">
      <span><i class="mark sample">1</i>{{ text('key-step') }}</span>
      <span><i class="bar sample" />{{ text('key-protection') }}</span>
      <span><i class="bar sample control" />{{ text('key-control') }}</span>
    </p>
  </div>
</template>

<style scoped>
.time-line {
  --face-room: 48px;
  /* Even, and the numbers in a whole font size, as in OpeningNumber. */
  --mark: 22px;
  margin-top: var(--spacing-md);
}

.axis {
  display: flex;
  align-items: flex-end;
  min-height: 22px;
  margin-left: var(--face-room);
  color: var(--color-text-secondary);
  font-size: 0.75rem;
  line-height: 1.2;
}

.axis span {
  padding: 0 0 5px 4px;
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

.bar {
  --fill: color-mix(in srgb, var(--skill-steel) 58%, transparent);
  position: absolute;
  top: calc(8px + var(--lane, 0) * 26px);
  height: var(--mark);
  box-sizing: border-box;
  padding-left: 10px;
  border-radius: 11px;
  background: var(--fill);
  color: var(--color-text-primary);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: var(--mark);
  white-space: nowrap;
}

.bar.control {
  --fill: color-mix(in srgb, var(--skill-rust) 58%, transparent);
}

.bar.late span {
  position: absolute;
  right: calc(100% + 6px);
}

.bar.stays {
  border-radius: 11px 0 0 11px;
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
  margin-left: calc(var(--mark) * -0.5);
  padding: 0;
  border: 2px solid var(--color-bg-primary);
  border-radius: 50%;
  background: var(--color-text-primary);
  color: var(--color-bg-primary);
  font: inherit;
  font-size: 11px;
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
  cursor: inherit;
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
