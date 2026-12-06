<script setup lang="ts">
/* Who Would Win?'s result for two games or more: each team's chance to win
   the match, more than half of them, and a draw's for an even number, worked
   out from the games' chances as shown so that they agree with the games'
   own; a switch of the games, each over its own chance bar; and the game
   picked there, game 1 to begin with, drawn as a lone game's result is. */

import { computed, ref } from 'vue'

import WwwChanceBar from './WwwChanceBar.vue'
import WwwChances from './WwwChances.vue'
import WwwResult, { type WwwShown } from './WwwResult.vue'
import SegmentedPicker from '@/components/ui/SegmentedPicker.vue'
import { slPercent } from '@/components/guide/sl/useSlNames'
import { winsNeeded } from '@/lib/pvp/model/odds'
import { matchChances } from '@/lib/pvp/www/match'
import { useI18nStore } from '@/stores/i18n'

const { games } = defineProps<{ games: readonly WwwShown[] }>()

const i18n = useI18nStore()

const picked = ref(0)
// A later prediction can hold fewer games than the one picked.
const shownGame = computed(() => Math.min(picked.value, games.length - 1))

const chances = computed(() => games.map((game) => game.panel.shown / 1000))
const match = computed(() => matchChances(chances.value))
const segments = computed(() =>
  chances.value.map((chance, index) => ({
    key: String(index),
    label: i18n.t('app.www-game', { n: index + 1 }),
    selected: shownGame.value === index,
    chance,
  })),
)
</script>

<template>
  <div class="www-match-result">
    <section class="www-summary">
      <WwwChances :chance="match.a" :draw="match.draw" />
      <p class="www-caption">
        {{ i18n.t('app.www-match-chance', { need: winsNeeded(games.length), n: games.length }) }}
        <template v-if="match.draw">
          ·
          <span class="www-draw">
            {{ i18n.t('app.www-match-draw', { percent: slPercent(match.draw) }) }}
          </span>
        </template>
      </p>
    </section>

    <SegmentedPicker
      v-slot="{ segment }"
      class="www-pick"
      :segments
      small
      @select="picked = Number($event)"
    >
      <span class="www-pick-game">
        {{ segment.label }}
        <span class="visually-hidden">
          {{ i18n.t('app.www-team-a') }} {{ slPercent(segment.chance) }},
          {{ i18n.t('app.www-team-b') }} {{ slPercent(1 - segment.chance) }}
        </span>
        <WwwChanceBar :chance="segment.chance" />
      </span>
    </SegmentedPicker>

    <WwwResult :panel="games[shownGame]!.panel" :groups="games[shownGame]!.groups" />
  </div>
</template>

<style scoped>
.www-match-result {
  display: grid;
  gap: 18px;
}

.www-summary {
  display: grid;
  grid-template-columns: minmax(0, var(--www-result-max));
  justify-content: center;
  gap: 8px;
  min-width: 0;
  container-type: inline-size;
}

.www-caption {
  margin: 0;
  font-size: 14px;
  text-align: center;
  color: var(--color-text-primary);
}

.www-draw {
  color: var(--color-text-secondary);
}

.www-pick {
  --segment-active-bg: color-mix(
    in srgb,
    var(--color-text-secondary) 30%,
    var(--color-bg-secondary)
  );
  --segment-active-color: var(--color-text-primary);
  justify-self: center;
}

.www-pick-game {
  display: inline-grid;
  gap: 2px;
}

@container (max-width: 519px) {
  .www-pick {
    --segment-inline-padding: 5px;
  }
}

@container (max-width: 299px) {
  .www-pick {
    --segment-inline-padding: 2px;
  }
}
</style>
