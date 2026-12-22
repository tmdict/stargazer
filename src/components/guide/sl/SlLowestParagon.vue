<script setup lang="ts">
/* The generator's lowest paragon: a picker of one choice, lit once a level
   above 0+ is picked, whose list runs from 0+ to the top level, and an info
   tip on what it leaves out and how every level already counts upgrades. In a
   phone's control rows (PageControls) it is a menu like the pickers beside it,
   with the tip under its list. */

import { computed } from 'vue'

import DropdownRow from '@/components/ui/DropdownRow.vue'
import DropdownSelect from '@/components/ui/DropdownSelect.vue'
import IconCaret from '@/components/ui/IconCaret.vue'
import InfoTipButton from '@/components/ui/InfoTipButton.vue'
import SegmentedPicker from '@/components/ui/SegmentedPicker.vue'
import TooltipCard from '@/components/ui/TooltipCard.vue'
import UpgradeIconText from '@/components/ui/UpgradeIconText.vue'
import UpgradeLevelFloor from '@/components/ui/UpgradeLevelFloor.vue'
import { useControlPlace } from '@/composables/usePageControls'
import { LEVEL_RANGE, levelName } from '@/lib/characters/upgradeLevels'
import type { AppLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { appKeyLabel } from '@/utils/skillLabels'

const level = defineModel<number>({ required: true })
// A picture of the picker names it in the picture's language.
const { lang } = defineProps<{ lang?: AppLocale }>()

const i18n = useI18nStore()
const place = useControlPlace()
const t = (key: string): string => (lang ? appKeyLabel(key, lang) : i18n.t(key))

// The tip as the info button's name, since a screen reader never reaches the
// tip itself; each level token drawn as an icon is read as its name.
const TIPS = ['app.sl-lowest-paragon-tip', 'app.sl-lowest-paragon-upgrades-tip']
const spoken = (key: string): string =>
  t(key).replace(/\{(paragon|refinement)\}/g, (_, kind: string) => `${t(`app.${kind}`)} `)
const tipLabel = computed(() => [t('app.lowest-paragon'), ...TIPS.map(spoken)].join(' '))

const { max } = LEVEL_RANGE.paragon
const LEVELS = Array.from({ length: max + 1 }, (_, n) => n)

const nameOf = (n: number): string => `${levelName('paragon', n, t)}${n < max ? '+' : ''}`

const pick = (n: number, close: () => void): void => {
  level.value = n
  close()
}
</script>

<template>
  <span class="sl-lowest-paragon">
    <DropdownSelect
      :label="t('app.lowest-paragon')"
      :title="t('app.lowest-paragon')"
      :lit="level > 0"
      floating
    >
      <template v-if="place" #label>
        <span class="sl-lowest-paragon-value"><UpgradeLevelFloor kind="paragon" :level /></span>
      </template>
      <template v-else #trigger="{ open, toggle }">
        <SegmentedPicker
          :segments="[
            { key: 'paragon', label: nameOf(level), selected: level > 0, expanded: open },
          ]"
          :aria-label="t('app.lowest-paragon')"
          @select="toggle()"
        >
          <span class="sl-lowest-paragon-value">
            <UpgradeLevelFloor kind="paragon" :level />
            <IconCaret />
          </span>
        </SegmentedPicker>
      </template>
      <template #default="{ close }">
        <DropdownRow
          v-for="n in LEVELS"
          :key="n"
          :label="nameOf(n)"
          :selected="n === level"
          @click="pick(n, close)"
        >
          <UpgradeLevelFloor kind="paragon" :level="n" />
        </DropdownRow>
        <div v-if="place" class="sl-lowest-paragon-note">
          <p v-for="tip in TIPS" :key="tip"><UpgradeIconText :text="t(tip)" /></p>
        </div>
      </template>
    </DropdownSelect>
    <InfoTipButton v-if="!place" :label="tipLabel">
      <TooltipCard :name="t('app.lowest-paragon')">
        <div v-for="tip in TIPS" :key="tip" class="sl-lowest-paragon-tip">
          <UpgradeIconText :text="t(tip)" />
        </div>
      </TooltipCard>
    </InfoTipButton>
  </span>
</template>

<style scoped>
.sl-lowest-paragon {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.sl-lowest-paragon-value {
  --caret-font-size: 0.65rem;
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  height: 1lh;
}

.sl-lowest-paragon-tip + .sl-lowest-paragon-tip {
  margin-top: var(--spacing-sm);
}

@media (max-width: 768px) {
  .sl-lowest-paragon > :deep(.dropdown) {
    flex: 1;
  }
}

.sl-lowest-paragon-note {
  max-width: 18rem;
  margin-top: var(--spacing-xs);
  padding: var(--spacing-sm) var(--spacing-md);
  border-top: 1px solid var(--color-border-light);
  color: var(--color-text-secondary);
  font-size: 0.8rem;
  line-height: 1.45;
}

.sl-lowest-paragon-note > p {
  margin: 0;
  color: inherit;
  font: inherit;
}

.sl-lowest-paragon-note > p + p {
  margin-top: var(--spacing-sm);
}
</style>
