<script setup lang="ts">
import { computed } from 'vue'

import ChoicePicker from '@/components/ui/ChoicePicker.vue'
import DropdownSelect from '@/components/ui/DropdownSelect.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import { MAX_STITCH_GAP, type StitchDirection, type StitchFit } from '@/composables/useImageStitch'
import { useI18nStore } from '@/stores/i18n'

const i18n = useI18nStore()

const direction = defineModel<StitchDirection>('direction', { required: true })
const gap = defineModel<number | ''>('gap', { required: true })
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

const itemsOf = <K extends string>(options: { key: K; label: string }[], picked: K) =>
  options.map((option) => ({ ...option, selected: option.key === picked }))
const labelOf = (options: { key: string; label: string }[], picked: string): string =>
  options.find((option) => option.key === picked)?.label ?? ''
</script>

<template>
  <div class="settings wide-controls">
    <div class="setting">
      <span class="setting-label">{{ i18n.t('app.direction') }}</span>
      <PageControlsItem place="top">
        <ChoicePicker
          :label="i18n.t('app.direction')"
          :segments="itemsOf(directions, direction)"
          @select="direction = $event"
        />
      </PageControlsItem>
    </div>

    <div class="setting">
      <span class="setting-label">{{ i18n.t('app.fit') }}</span>
      <PageControlsItem place="top">
        <DropdownSelect
          large
          floating
          :label="labelOf(fits, fit)"
          :title="i18n.t('app.fit')"
          :items="itemsOf(fits, fit)"
          @select="fit = $event as StitchFit"
        />
      </PageControlsItem>
    </div>

    <div class="setting">
      <span class="setting-label">{{ i18n.t('app.gap') }}</span>
      <PageControlsItem place="top" v-slot="{ placed }">
        <label class="gap-input control-field">
          <template v-if="placed">{{ i18n.t('app.gap') }}</template>
          <input
            v-model.number="gap"
            type="number"
            min="0"
            :max="MAX_STITCH_GAP"
            class="setting-input gap"
          />
          <span class="unit">px</span>
        </label>
      </PageControlsItem>
    </div>

    <div class="setting">
      <span class="setting-label">{{ i18n.t('app.background') }}</span>
      <PageControlsItem place="top">
        <DropdownSelect
          large
          floating
          :label="labelOf(backgrounds, background)"
          :title="i18n.t('app.background')"
          :items="itemsOf(backgrounds, background)"
          @select="background = $event"
        />
      </PageControlsItem>
    </div>
  </div>
</template>

<style scoped>
.settings {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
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

.setting-input {
  min-height: var(--pill-large-height);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-medium);
  background: var(--color-bg-raised);
  color: var(--color-text-primary);
  font-size: max(0.85rem, var(--field-min-font-size));
  padding: var(--spacing-xs) var(--spacing-sm);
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
