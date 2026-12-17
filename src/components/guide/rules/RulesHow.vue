<script setup lang="ts">
/* What the formation engine does, and how to read a rule card, on one of
   Gunnar's rules. */

import { computed } from 'vue'

import RulesCard from './RulesCard.vue'
import TextParts from '@/components/ui/TextParts.vue'
import { SL_GENERATOR_PATH } from '@/lib/guide'
import { interpolateParts, type TextPart } from '@/utils/interpolate'
import { ruleUnitOf, useRulesNames } from './useRules'

const emit = defineEmits<{ open: [list: string] }>()

const { t, proseName, unitName } = useRulesNames()

const sample = ruleUnitOf('gunnar')

const intro = computed(() =>
  interpolateParts(t('rules-how-intro'), {
    generator: [{ text: t('rules-how-intro-generator'), to: SL_GENERATOR_PATH }],
    arena: [{ text: t('arena'), to: '/' }],
    teams: [{ text: t('teams'), to: '/teams' }],
  }),
)

const bold = (key: string): TextPart[] => [{ text: t(key), marked: true }]
const KEYS = ['effect', 'list', 'use', 'enemy', 'tile', 'weight', 'hard']
const keys = computed(() =>
  KEYS.map((key) =>
    interpolateParts(t(`rules-how-key-${key}`), {
      list: bold('rules-row-list'),
      goes: bold('rules-row-goes-to'),
      counts: bold('rules-row-counts'),
      lands: bold('rules-row-lands-on'),
      targets: bold('rules-row-targets'),
      keep: bold('rules-row-keep-away'),
      tile: bold('rules-row-tile'),
      weight: bold('rules-row-weight'),
      hard: bold('rules-hard'),
    }),
  ),
)
</script>

<template>
  <section class="rules-view">
    <h2>{{ t('rules-how') }}</h2>
    <p><TextParts :parts="intro" /></p>
    <p>{{ t('rules-how-best') }}</p>
    <p>{{ t('rules-how-phantimal') }}</p>
    <p>{{ t('rules-how-hard') }}</p>
    <p>{{ t('rules-how-generator') }}</p>

    <h2>{{ t('rules-how-reading') }}</h2>
    <RulesCard
      v-if="sample"
      :card="sample.cards[0]!"
      :who="proseName(unitName(sample))"
      :open-list="null"
      @open="emit('open', $event)"
    />
    <p class="swatch-legend reading-meta" data-theme="dark">
      <span><i class="swatch ally" />{{ t('rules-on-ours') }}</span>
      <span><i class="swatch enemy" />{{ t('rules-on-theirs') }}</span>
    </p>
    <ul class="reading-secondary">
      <li v-for="(parts, index) in keys" :key="index"><TextParts :parts /></li>
    </ul>
  </section>
</template>

<style scoped>
.swatch-legend {
  margin-top: -4px;
}

.swatch.ally {
  background: var(--unit-frame-ally);
}

.swatch.enemy {
  background: var(--unit-frame-enemy);
}
</style>
