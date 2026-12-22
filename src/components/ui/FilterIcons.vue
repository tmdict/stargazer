<script setup lang="ts">
import { computed } from 'vue'

import { CLASS_ORDER, compareByOrder, FACTION_ORDER } from '@/lib/filterOrder'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'

const gameDataStore = useGameDataStore()
const i18n = useI18nStore()

const {
  options,
  iconPrefix,
  size = 36,
  activeBorderColor = 'var(--color-bg-raised)',
  noAll = false,
} = defineProps<{
  options: string[]
  iconPrefix: string // 'class' or 'faction'
  size?: number // button size in px
  activeBorderColor?: string // CSS color for the selected icon's border
  noAll?: boolean // leaves All to the owner, for icon groups that share one
}>()
const modelValue = defineModel<string>({ required: true })

const iconSize = computed(() => Math.round(size * 0.78))
const factionIconSize = computed(() => Math.round(size * 0.89))
const borderWidth = computed(() => (size >= 36 ? 4 : 3))

const PREFIX_ORDERS: Record<string, readonly string[]> = {
  faction: FACTION_ORDER,
  class: CLASS_ORDER,
}

const getIconPath = (iconPrefix: string, option: string): string => {
  const iconKey = `${iconPrefix}-${option}`
  return gameDataStore.getIcon(iconKey)
}

// An option is drawn as its icon alone, so one with no icon is left out.
const orderedOptions = computed(() => {
  const drawn = options.filter((option) => getIconPath(iconPrefix, option) !== '')
  const order = PREFIX_ORDERS[iconPrefix]
  return order ? drawn.sort((a, b) => compareByOrder(a, b, order)) : drawn
})
</script>

<template>
  <div class="icon-filter">
    <div class="icon-options">
      <!-- Clear/None option -->
      <button
        v-if="!noAll"
        :class="['icon-option', 'clear-option', { active: modelValue === '' }]"
        :style="{
          minWidth: `${size}px`,
          height: `${size}px`,
          '--active-border-color': activeBorderColor,
        }"
        :aria-pressed="modelValue === ''"
        @click="modelValue = ''"
      >
        <span class="clear-label" :style="{ fontSize: `${Math.round(size * 0.39)}px` }">{{
          i18n.t('app.all')
        }}</span>
      </button>

      <!-- Icon options -->
      <button
        v-for="option in orderedOptions"
        :key="option"
        :class="['icon-option', { active: modelValue === option }]"
        :style="{
          width: `${size}px`,
          height: `${size}px`,
          borderWidth: `${borderWidth}px`,
          '--active-border-color': activeBorderColor,
        }"
        :aria-label="i18n.t(`game.${option}`)"
        :aria-pressed="modelValue === option"
        @click="modelValue = modelValue === option ? '' : option"
      >
        <img
          :src="getIconPath(iconPrefix, option)"
          alt=""
          class="filter-icon"
          :style="{
            width: `${iconPrefix === 'faction' ? factionIconSize : iconSize}px`,
            height: `${iconPrefix === 'faction' ? factionIconSize : iconSize}px`,
          }"
        />
      </button>
    </div>
  </div>
</template>

<style scoped>
.icon-filter {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  align-items: center;
}

.icon-options {
  display: flex;
  gap: var(--spacing-xs);
  flex-wrap: wrap;
  justify-content: center;
}

.icon-option {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4px solid transparent;
  border-radius: 50%;
  background-color: transparent;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 2px;
}

.icon-option:hover {
  transform: scale(1.15);
}

.icon-option:active {
  transform: scale(0.95);
}

.icon-option.active {
  border-color: var(--active-border-color, var(--color-bg-raised));
}

.clear-option {
  border-width: 0;
  color: var(--color-text-secondary);
}

.clear-option:hover,
.clear-option.active {
  color: var(--color-primary);
}

/* One line: a label wider than an icon widens its option. */
.clear-label {
  padding: 3px 1px;
  border-block: 2px solid transparent;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  user-select: none;
  transition: translate var(--transition-fast);
}

.clear-option.active .clear-label {
  border-bottom-color: var(--active-border-color, var(--color-bg-raised));
  translate: 0 -2px;
}

.filter-icon {
  object-fit: contain;
}
</style>
