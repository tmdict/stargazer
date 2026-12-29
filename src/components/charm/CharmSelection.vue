<script setup lang="ts">
/* The Arena tab's Charms list: the season's charms, then its charm types, with
   a filter by mechanic. Names and text come from the skill text, so they show in
   the reader's skill language once the app has fetched it. */

import { computed, shallowRef } from 'vue'

import CharmChip from './CharmChip.vue'
import CharmTypeIcon from './CharmTypeIcon.vue'
import ItemFilterStrip from '@/components/ItemFilterStrip.vue'
import PageControls from '@/components/ui/PageControls.vue'
import { useListFilters } from '@/composables/useCharacterFilters'
import { loadCharms } from '@/lib/dataLoader'
import { oldestFirst } from '@/lib/heroAge'
import { CURRENT_SEASON } from '@/lib/seasonal'
import { useI18nStore } from '@/stores/i18n'
import { getSkillLanguage } from '@/utils/skillLocale'

const i18n = useI18nStore()

// A charm's file has one entry for each tag, with the tiers that have it.
const listed = loadCharms().map((charm) => ({
  charm,
  tags: Object.fromEntries(
    Object.entries(charm.tags ?? {}).map(([tag, { mods }]) => [tag, [{ mods }]]),
  ),
}))
const { mechanicFilter, filtered } = useListFilters(shallowRef(listed))

const lang = computed(() => i18n.effectiveSkillLocale)
const language = computed(() => getSkillLanguage(lang.value))

// A charm type has no tags, so a filter hides them all.
const types = computed(() =>
  mechanicFilter.value
    ? []
    : Object.entries(language.value?.charmTypes ?? {}).map(([type, text]) => ({ type, ...text })),
)

const rows = computed(() =>
  filtered.value.map(({ charm }) => ({
    charm,
    heroes: oldestFirst(charm.heroes),
    text: language.value?.charms?.charms[charm.id]?.at(-1),
  })),
)

const heading = (label: string): string =>
  `${i18n.t('game.season')} ${CURRENT_SEASON} ${i18n.t(label)}`
</script>

<template>
  <div class="seasonal-list">
    <PageControls><ItemFilterStrip v-model="mechanicFilter" :listed /></PageControls>
    <section v-if="rows.length" class="charm-group">
      <h3 class="seasonal-title">{{ heading('app.charms') }}</h3>
      <div class="charm-chips">
        <CharmChip
          v-for="{ charm, heroes, text } in rows"
          :key="charm.id"
          :charm
          :heroes
          :text
          :lang
        />
      </div>
    </section>
    <section v-if="types.length" class="charm-group">
      <h3 class="seasonal-title">{{ heading('app.mythic-charm-types') }}</h3>
      <div class="seasonal-cells">
        <div v-for="{ type, name, bonus } in types" :key="type" class="seasonal-cell">
          <CharmTypeIcon :type :name :bonus />
          <span class="seasonal-cell-name" :lang>{{ name }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.charm-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.charm-chips {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(224px, 100%), 1fr));
  gap: 10px;
  padding: var(--spacing-lg) var(--spacing-2xl) var(--spacing-lg) var(--spacing-lg);
}

@media (max-width: 768px) {
  .charm-chips {
    padding: var(--spacing-md);
  }
}

@media (max-width: 480px) {
  .charm-chips {
    padding: var(--spacing-sm);
  }
}
</style>
