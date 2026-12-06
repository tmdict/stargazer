<script setup lang="ts">
/* The map's rules, text alone: each a heading and its text. */

import { useRulesNames } from './useRules'

const RULES = 4

const { t } = useRulesNames()
</script>

<template>
  <section class="rules-view">
    <h2>{{ t('rules-map') }}</h2>
    <div v-for="n in RULES" :key="n" class="rules-box">
      <h3>{{ t(`rules-map-${n}`) }}</h3>
      <p>{{ t(`rules-map-${n}-text`) }}</p>
    </div>
  </section>
</template>

<style scoped>
h3 {
  margin: 0;
}

h3 + p {
  margin-top: 4px;
}
</style>
