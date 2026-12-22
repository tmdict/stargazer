<script setup lang="ts">
import { computed } from 'vue'

import ChoicePicker from '@/components/ui/ChoicePicker.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import type { StitchDirection, StitchFit } from '@/composables/useImageStitch'
import { useI18nStore } from '@/stores/i18n'

const i18n = useI18nStore()

const direction = defineModel<StitchDirection>('direction', { required: true })
const gap = defineModel<number>('gap', { required: true })
const background = defineModel<string>('background', { required: true })
const fit = defineModel<StitchFit>('fit', { required: true })

const directions = computed(() => [
  { key: 'horizontal' as const, label: i18n.t('app.horizontal') },
  { key: 'vertical' as const, label: i18n.t('app.vertical') },
])
const fits = computed(() => [
  { key: 'original' as const, label: i18n.t('app.fit-original') },
  { key: 'scale' as const, label: i18n.t('app.fit-scale') },
])
const backgrounds = computed(() => [
  { key: 'transparent', label: i18n.t('app.transparent') },
  { key: '#ffffff', label: i18n.t('app.white') },
  { key: '#000000', label: i18n.t('app.black') },
])

const segmentsOf = <K extends string>(options: { key: K; label: string }[], picked: K) =>
  options.map((option) => ({ ...option, selected: option.key === picked }))
</script>

<template>
  <div class="settings wide-controls">
    <div class="setting">
      <span class="setting-label">{{ i18n.t('app.direction') }}</span>
      <PageControlsItem place="top" v-slot="{ placed }">
        <ChoicePicker
          v-if="placed"
          :label="i18n.t('app.direction')"
          :segments="segmentsOf(directions, direction)"
          @select="direction = $event"
        />
        <div v-else class="segmented">
          <button
            v-for="option in directions"
            :key="option.key"
            class="seg-btn"
            :class="{ active: direction === option.key }"
            @click="direction = option.key"
          >
            {{ option.label }}
          </button>
        </div>
      </PageControlsItem>
    </div>

    <div class="setting">
      <span class="setting-label">{{ i18n.t('app.fit') }}</span>
      <PageControlsItem place="top" v-slot="{ placed }">
        <ChoicePicker
          v-if="placed"
          :label="i18n.t('app.fit')"
          :segments="segmentsOf(fits, fit)"
          @select="fit = $event"
        />
        <select v-else v-model="fit" class="setting-input">
          <option v-for="option in fits" :key="option.key" :value="option.key">
            {{ option.label }}
          </option>
        </select>
      </PageControlsItem>
    </div>

    <div class="setting">
      <span class="setting-label">{{ i18n.t('app.gap') }}</span>
      <PageControlsItem place="top" v-slot="{ placed }">
        <label class="gap-input control-field">
          <template v-if="placed">{{ i18n.t('app.gap') }}</template>
          <input v-model.number="gap" type="number" min="0" max="200" class="setting-input gap" />
          <span class="unit">px</span>
        </label>
      </PageControlsItem>
    </div>

    <div class="setting">
      <span class="setting-label">{{ i18n.t('app.background') }}</span>
      <PageControlsItem place="top" v-slot="{ placed }">
        <ChoicePicker
          v-if="placed"
          :label="i18n.t('app.background')"
          :segments="segmentsOf(backgrounds, background)"
          @select="background = $event"
        />
        <select v-else v-model="background" class="setting-input">
          <option v-for="option in backgrounds" :key="option.key" :value="option.key">
            {{ option.label }}
          </option>
        </select>
      </PageControlsItem>
    </div>
  </div>
</template>

<style scoped>
.settings {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--spacing-lg);
}

.setting {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.setting-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.segmented,
.setting-input {
  min-height: 34px;
}

.segmented {
  display: inline-flex;
  border: 2px solid var(--color-primary);
  border-radius: var(--radius-medium);
  overflow: hidden;
}

.seg-btn {
  border: none;
  background: var(--color-bg-raised);
  color: var(--color-primary);
  font-size: max(0.85rem, var(--field-min-font-size));
  font-weight: 600;
  padding: var(--spacing-xs) var(--spacing-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.seg-btn.active {
  background: var(--color-primary);
  color: #fff;
}

.setting-input {
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-medium);
  background: var(--color-bg-raised);
  color: var(--color-text-primary);
  font-size: max(0.85rem, var(--field-min-font-size));
  padding: var(--spacing-xs) var(--spacing-sm);
}

select.setting-input {
  appearance: none;
  padding-right: 1.6rem;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right var(--spacing-sm) center;
  background-size: 12px;
}

.gap-input {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.setting-input.gap {
  width: 64px;
}

.unit {
  font-size: 0.82rem;
  color: var(--color-text-secondary);
}
</style>
