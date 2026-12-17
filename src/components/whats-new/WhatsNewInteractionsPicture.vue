<script setup lang="ts">
/* The Honor Duel Interactions page in small: its three views with the heroes'
   row of portraits to jump by, and one part's text with one of the part's own
   example boards. */

import { computed } from 'vue'

import GridSnippet from '@/components/grid/GridSnippet.vue'
import GuidePortrait from '@/components/guide/GuidePortrait.vue'
import HelpMock from '@/components/help/HelpMock.vue'
import HelpScene from '@/components/help/HelpScene.vue'
import HelpTextLines from '@/components/help/HelpTextLines.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import { useHelpLocale } from '@/composables/useHelpLocale'
import { gridStyles } from '@/content/hd/item/lethal-elixir/LethalElixir.data'
import { DUEL_HERO_PARTS } from '@/lib/hd/interactions'
import { appLabel, curatedHeroName, gameLabel } from '@/utils/skillLabels'

const lang = useHelpLocale()

// Written out: counting the parts by kind, as the page does, would bring the
// mode's whole catalog into the popup.
const EQUIPMENT_PARTS = 9
const ARTIFACT_PARTS = 10

const heroes = computed(() => {
  const collator = new Intl.Collator(lang.value)
  return Object.keys(DUEL_HERO_PARTS).sort((a, b) =>
    collator.compare(curatedHeroName(a, lang.value), curatedHeroName(b, lang.value)),
  )
})

const views = computed(() => [
  { label: appLabel('heroes', lang.value), count: heroes.value.length, active: true },
  { label: gameLabel('equipment', lang.value), count: EQUIPMENT_PARTS },
  { label: gameLabel('duel-artifact', lang.value), count: ARTIFACT_PARTS },
])

const PART_HERO = 'peggy'

const HERO_LINES = [96, 82]
const BOARD_LINES = [96, 84, 90, 58]
</script>

<template>
  <HelpScene>
    <template #from>
      <HelpMock
        :caption="appLabel('duel-interactions-title-short', lang)"
        class="dark-content"
        data-theme="dark"
      >
        <div class="views">
          <FilterChip
            v-for="view in views"
            :key="view.label"
            dark
            :label="view.label"
            :count="view.count"
            :active="view.active"
          />
        </div>
        <div class="jump">
          <GuidePortrait v-for="slug in heroes" :key="slug" :slug :lang :size="28" />
        </div>
        <div class="part-head">
          <GuidePortrait :slug="PART_HERO" :lang :size="26" />
          {{ curatedHeroName(PART_HERO, lang) }}
        </div>
        <HelpTextLines :widths="HERO_LINES" />
      </HelpMock>
    </template>
    <template #to>
      <HelpMock class="dark-content" data-theme="dark">
        <div class="part">
          <HelpTextLines :widths="BOARD_LINES" />
          <GridSnippet class="board" :grid-style="gridStyles.mapI" />
        </div>
      </HelpMock>
    </template>
  </HelpScene>
</template>

<style scoped>
.views,
.jump {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.jump {
  margin-top: 12px;
}

.part-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 14px 0 10px;
  padding-bottom: 6px;
  border-bottom: 1.5px solid var(--color-text-primary);
  font-size: 0.9rem;
  font-weight: 700;
}

.part {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 36%;
  align-items: center;
  gap: 14px;
  height: 100%;
}

.part .board {
  width: 100%;
  margin: 0;
}
</style>
