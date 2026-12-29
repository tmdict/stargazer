<script setup lang="ts">
/* The filters of a list of heroes, units or items: the mechanics menu, after the
   host's own menus, and the icons of the factions and classes in it. On a phone
   (PageControls) the menus go to `menusPlace` and the icons to a row of their own
   that scrolls sideways, where one All stands for both groups. */

import { computed } from 'vue'

import CharacterFilterMechanics from './CharacterFilterMechanics.vue'
import SearchButton from './search/SearchButton.vue'
import ControlButton from './ui/ControlButton.vue'
import FilterIcons from './ui/FilterIcons.vue'
import PageControlsItem from './ui/PageControlsItem.vue'
import type { Listed } from '@/composables/useCharacterFilters'
import { PLACEHOLDER_NONE } from '@/lib/characters/placeholder'
import type { MechanicPick, Tagged } from '@/lib/mechanics'
import { useI18nStore } from '@/stores/i18n'

const factionFilter = defineModel<string>('factionFilter', { default: '' })
const classFilter = defineModel<string>('classFilter', { default: '' })
const mechanicFilter = defineModel<MechanicPick | null>('mechanicFilter', { default: null })

const {
  characters,
  mechanicPool,
  mixed = false,
  search = false,
  menusPlace = 'settings',
} = defineProps<{
  characters: readonly Listed[]
  // `characters` with the icon filters applied: what the mechanics menu counts
  // in. Without it the strip has no mechanics menu.
  mechanicPool?: readonly Tagged[]
  // Whether the list holds more than heroes, whose mechanics the menu then takes from
  // it.
  mixed?: boolean
  // Whether the site's search opens from here too.
  search?: boolean
  menusPlace?: 'top' | 'settings'
}>()

const i18n = useI18nStore()

const optionsOf = (pick: (listed: Listed) => string | undefined): string[] =>
  [...new Set(characters.map(pick))]
    .filter((v): v is string => v !== undefined && v !== PLACEHOLDER_NONE)
    .sort()

const factionOptions = computed(() => optionsOf((c) => c.faction))
const classOptions = computed(() => optionsOf((c) => c.class))

const iconFilter = computed(() => factionFilter.value !== '' || classFilter.value !== '')
const hasActiveFilter = computed(() => iconFilter.value || mechanicFilter.value !== null)

const clearIcons = (): void => {
  factionFilter.value = ''
  classFilter.value = ''
}

// Clicks on the strip background (gaps, between rows) clear every filter.
// The filters render their options as <button>s, so a closest() check skips
// any click that actually landed on one, and on a group of them (the energy
// stepper), whose readout is not background. closest() and not contains():
// the pill's clear button has removed itself by the time its click arrives.
// While a dropdown in the strip is open, a click outside it is only its
// dismissal; the host's dropdowns are slot content, so the open one is found
// by its trigger's aria-expanded. A click in the host's row above the icons
// is left alone too, since that row holds no filter.
function handleStripClick(e: MouseEvent) {
  if (!hasActiveFilter.value) return
  if ((e.currentTarget as HTMLElement).querySelector('[aria-expanded="true"]')) return
  if ((e.target as HTMLElement).closest('a, button, [role="group"], .above-icons')) return
  clearIcons()
  mechanicFilter.value = null
}
</script>

<template>
  <div
    class="filter-strip wide-controls"
    :class="{ resettable: hasActiveFilter }"
    @click="handleStripClick"
  >
    <div v-if="$slots.menus || mechanicPool" class="menus-row">
      <PageControlsItem v-if="search" :place="menusPlace" :order="1"
        ><SearchButton
      /></PageControlsItem>
      <PageControlsItem :place="menusPlace">
        <slot name="menus" />
        <CharacterFilterMechanics
          v-if="mechanicPool"
          v-model="mechanicFilter"
          :pool="mechanicPool"
          :listed="mixed ? characters : undefined"
        />
      </PageControlsItem>
    </div>
    <div v-if="$slots['above-icons']" class="above-icons picker-strip-row">
      <PageControlsItem place="settings"><slot name="above-icons" /></PageControlsItem>
    </div>
    <div v-if="factionOptions.length > 0" class="icons-row">
      <PageControlsItem place="filters" v-slot="{ placed }">
        <ControlButton
          v-if="placed"
          :label="i18n.t('app.all')"
          :pressed="!iconFilter"
          @click="clearIcons"
        />
        <FilterIcons
          v-model="factionFilter"
          icon-prefix="faction"
          :no-all="placed"
          :options="factionOptions"
          active-border-color="var(--color-primary)"
        />
        <FilterIcons
          v-model="classFilter"
          icon-prefix="class"
          :no-all="placed"
          :options="classOptions"
          active-border-color="var(--color-primary)"
        />
      </PageControlsItem>
    </div>
  </div>
</template>

<style scoped>
.filter-strip {
  display: flex;
  flex-direction: column;
  gap: var(--picker-row-gap);
}

.filter-strip.resettable {
  cursor: pointer;
}

.filter-strip.resettable .above-icons {
  cursor: auto;
}

.icons-row {
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
  flex-wrap: wrap;
}

.menus-row {
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
  flex-wrap: wrap;
}
</style>
