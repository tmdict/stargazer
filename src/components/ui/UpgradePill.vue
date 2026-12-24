<script setup lang="ts">
/* The paragon / refinement pill, board-free: levels in, picks out. It lets the
   import reviews, Who Would Win? and the Rosters tab edit levels off the board,
   where a tap opens the level picker, and shows levels read-only in the picker
   and under the board panel's portraits (whose taps the panel handles through
   the grid context). One component, so a level reads the same everywhere. */

import { computed, ref } from 'vue'

import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import UpgradeLevelLabel from '@/components/ui/UpgradeLevelLabel.vue'
import UpgradeLevelPicker from '@/components/ui/UpgradeLevelPicker.vue'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import {
  hasWeapon,
  LEVEL_RANGE,
  levelsName,
  withPick,
  type UpgradeKind,
  type UpgradeLevels,
} from '@/lib/characters/upgradeLevels'
import { pillBackground } from '@/lib/characters/upgradeStats'
import { useI18nStore } from '@/stores/i18n'

const {
  paragon,
  refinement,
  editable = false,
  reserved = false,
  nested = false,
  lowerLevels = true,
} = defineProps<{
  paragon: number
  refinement: number
  editable?: boolean
  // Whether the picker offers the levels below Supreme+ and six stars.
  lowerLevels?: boolean
  // Invisible but still sized, so showing it doesn't reflow a hero grid.
  reserved?: boolean
  // Inside another control (the board panel's hero button): a plain span, since
  // a button can't hold a button, and the host labels and handles it.
  nested?: boolean
}>()

// Both levels at once, since a pick can change both: a host that rebuilt the
// hero's record from its props once per level would lose the first. A pick of
// the level already held changes nothing and is told apart, since an import's
// review takes it as the answer to its question.
const emit = defineEmits<{ levels: [next: UpgradeLevels]; held: [kind: UpgradeKind] }>()

const i18n = useI18nStore()

const background = computed(() => pillBackground(paragon, refinement))
const live = computed(() => editable && !nested)
const label = computed(() => (nested ? undefined : levelsName({ paragon, refinement }, i18n.t)))
// A tier with no EX weapon shows a dash on the weapon's half.
const weapon = computed(() => (hasWeapon(paragon) ? refinement : null))

const pickerToggle = ref<HTMLElement | null>(null)
const togglePicker = (event: MouseEvent): void => {
  pickerToggle.value = pickerToggle.value ? null : (event.currentTarget as HTMLElement)
}

const { anchor: tipEl, onMouseEnter: showTip, onMouseLeave: hideTip } = useHoverTooltip()

const pick = (kind: UpgradeKind, level: number): void => {
  const next = withPick({ paragon, refinement }, kind, level)
  if (next.paragon !== paragon || next.refinement !== refinement) emit('levels', next)
  else emit('held', kind)
}
</script>

<template>
  <component
    :is="live ? 'button' : 'span'"
    :type="live ? 'button' : undefined"
    class="upill"
    :class="{ editable: live, reserved, nested }"
    :style="{ background }"
    :role="live || nested ? undefined : 'img'"
    :aria-label="label"
    :aria-haspopup="live ? 'dialog' : undefined"
    :aria-expanded="live ? !!pickerToggle : undefined"
    :aria-hidden="reserved || undefined"
    @click="live && togglePicker($event)"
    @mouseenter="showTip"
    @mouseleave="hideTip"
  >
    <span class="useg" :class="{ max: paragon >= LEVEL_RANGE.paragon.max }">
      <UpgradeLevelLabel kind="paragon" :level="paragon" />
    </span>
    <span class="useg" :class="{ max: refinement >= LEVEL_RANGE.refinement.max }">
      <UpgradeLevelLabel kind="refinement" :level="weapon" />
    </span>
    <!-- Both teleported to the page's end; inside the pill only so the pill stays
         one element for the class a host gives it. -->
    <UpgradeLevelPicker
      v-if="pickerToggle"
      :heroes="[{ paragon, refinement }]"
      :toggle="pickerToggle"
      :lower-levels
      @pick="pick"
      @close="pickerToggle = null"
    />
    <TooltipPopup v-if="tipEl && label && !pickerToggle" :target-element="tipEl" variant="simple">
      <template #content>{{ label }}</template>
    </TooltipPopup>
  </component>
</template>

<style scoped>
.upill {
  display: inline-flex;
  padding: 0;
  border: none;
  border-radius: 999px;
  overflow: hidden;
  box-shadow:
    var(--upgrade-pill-rim),
    0 1px 3px rgba(0, 0, 0, 0.22);
  font: inherit;
  font-size: var(--upill-font-size, 10px);
  font-weight: 800;
  letter-spacing: 0.02em;
}

.useg {
  flex: 1 1 0;
  min-width: var(--upill-min-width, 24px);
  padding: var(--upill-pad-block, 2.5px) var(--upill-pad-inline, 5px);
  color: var(--upgrade-pill-gray-text);
}

.editable {
  cursor: pointer;
}

.nested {
  cursor: inherit;
}

.reserved {
  visibility: hidden;
}

.useg.max {
  color: #fff;
}

@media (pointer: coarse) {
  .editable {
    position: relative;
    overflow: visible;
  }

  .editable::after {
    content: '';
    position: absolute;
    inset: 0 0 -8px;
  }
}
</style>
