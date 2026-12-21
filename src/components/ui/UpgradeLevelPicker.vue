<script setup lang="ts">
/* The window a tap on a level opens: Supreme+ to P4 and six stars to R4, then
   below a line the levels used less, the tiers from Common to Supreme and one
   to five stars. Each row runs lowest first, as the game's badge or star with
   the pill's label under it (a lower tier's badge tells it apart, so it gets
   only a + or a dot), or as the pill's own chip where the data pack has no
   picture. It stays open after a pick, so a tier and its stars can be set in
   one visit. For several heroes a level is lit when all of them have it, and
   nothing is greyed, since each hero takes what its tier allows. */

import { computed } from 'vue'

import SelectionPopup from '@/components/ui/SelectionPopup.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import UpgradeLevelLabel from '@/components/ui/UpgradeLevelLabel.vue'
import { useInfoTip } from '@/composables/useInfoTip'
import {
  allowsLevel,
  LEVEL_RANGE,
  levelArt,
  levelName,
  levelsOfKind,
  tierOf,
  UPGRADE_KINDS,
  type UpgradeKind,
  type UpgradeLevels,
} from '@/lib/characters/upgradeLevels'
import { pillFill } from '@/lib/characters/upgradeStats'
import { useI18nStore } from '@/stores/i18n'
import { upgradeImages } from '@/utils/imageAssets'
import { onPhone } from '@/utils/popupLayout'

const {
  heroes,
  toggle,
  lowerLevels = true,
  keepOnLeave = false,
} = defineProps<{
  heroes: readonly UpgradeLevels[]
  // The button that opened the window, which it opens under.
  toggle: HTMLElement
  lowerLevels?: boolean
  // In an import review, where the other pickers stay too, the window stays
  // when the mouse leaves it.
  keepOnLeave?: boolean
}>()

const rect = toggle.getBoundingClientRect()
const position = { x: rect.left, y: rect.bottom + 4 }

const emit = defineEmits<{ pick: [kind: UpgradeKind, level: number]; close: [] }>()

const i18n = useI18nStore()
const {
  anchor: tipEl,
  payload: tip,
  hoverOpen,
  hoverClose,
  toggle: toggleTip,
} = useInfoTip<string>()

interface Choice {
  level: number
  art: string | undefined
  // A tier below Supreme+ under its badge: whether it is a "+" tier.
  mark: 'plus' | 'dot' | null
  fill: string
  max: boolean
  lit: boolean
  off: boolean
  tip: string
}

const choice = (kind: UpgradeKind, level: number): Choice => {
  // A hero can hold a pair its tier does not allow, which saved data keeps
  // (fitLevels): the level it holds is never greyed.
  const [hero] = heroes
  const off = heroes.length === 1 && hero![kind] !== level && !allowsLevel(hero!, kind, level)
  const tier = kind === 'paragon' ? tierOf(level) : undefined
  return {
    level,
    art: upgradeImages[levelArt(kind, level)],
    mark: tier ? (tier.plus ? 'plus' : 'dot') : null,
    fill: pillFill(kind, level),
    max: level >= LEVEL_RANGE[kind].max,
    lit: heroes.length > 0 && heroes.every((hero) => hero[kind] === level),
    off,
    tip: off ? i18n.t('app.unlocks-at-higher-tier') : levelName(kind, level, i18n.t),
  }
}

const sections = computed(() =>
  [(level: number) => level >= 0, (level: number) => level < 0]
    .slice(0, lowerLevels ? 2 : 1)
    .map((inSection) =>
      UPGRADE_KINDS.map((kind) => ({
        kind,
        choices: levelsOfKind(kind)
          .filter(inSection)
          .map((level) => choice(kind, level)),
      })),
    ),
)

// A greyed level answers a tap with its reason, the only way a phone shows it.
const choose = (event: MouseEvent, kind: UpgradeKind, choice: Choice): void => {
  if (choice.off) toggleTip(event, choice.tip)
  else emit('pick', kind, choice.level)
}

// A star count reads off its picture, so only a tier and a greyed level are
// named on hover.
const hover = (event: MouseEvent, kind: UpgradeKind, choice: Choice): void => {
  if (kind === 'paragon' || choice.off) hoverOpen(event, choice.tip)
}
</script>

<template>
  <!-- Outside any modal's container, so its clicks and Escape are stopped here
       rather than reaching the modal's own close listeners on document. -->
  <Teleport to="body">
    <SelectionPopup
      :label="i18n.t('app.pick-level')"
      :position
      :centered="onPhone()"
      :toggle
      over-modal
      :keep-on-leave
      @close="emit('close')"
      @click.stop
      @keydown.esc.stop="emit('close')"
    >
      <div class="level-picker" :class="{ 'top-only': !lowerLevels }">
        <template v-for="(rows, index) in sections" :key="index">
          <hr v-if="index > 0" class="level-line" />
          <div v-for="row in rows" :key="row.kind" class="level-row">
            <button
              v-for="choice in row.choices"
              :key="choice.level"
              type="button"
              class="level-choice"
              :class="{ lit: choice.lit, off: choice.off }"
              :aria-pressed="choice.lit"
              :aria-disabled="choice.off || undefined"
              :aria-label="choice.tip"
              @click="choose($event, row.kind, choice)"
              @mouseenter="hover($event, row.kind, choice)"
              @mouseleave="hoverClose"
            >
              <template v-if="choice.art">
                <img class="level-art" :src="choice.art" alt="" draggable="false" />
                <svg
                  v-if="choice.mark"
                  class="level-mark"
                  viewBox="0 0 8 8"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    v-if="choice.mark === 'plus'"
                    d="M3.25 0h1.5v3.25H8v1.5H4.75V8h-1.5V4.75H0v-1.5h3.25z"
                  />
                  <circle v-else cx="4" cy="4" r="1.6" />
                </svg>
                <UpgradeLevelLabel v-else :kind="row.kind" :level="choice.level" />
              </template>
              <span
                v-else
                class="level-chip"
                :class="{ max: choice.max }"
                :style="{ background: choice.fill }"
              >
                <UpgradeLevelLabel :kind="row.kind" :level="choice.level" />
              </span>
            </button>
          </div>
        </template>
      </div>
    </SelectionPopup>
    <TooltipPopup v-if="tipEl && tip" :target-element="tipEl" variant="simple">
      <template #content>{{ tip }}</template>
    </TooltipPopup>
  </Teleport>
</template>

<style scoped>
/* A set width, six choices wide below the line and five above: sized by its
   rows, the window would wrap them narrower when it first opens near the
   screen's edge, and the popup keeps the height it had then. */
.level-picker {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: calc(6 * 44px + 5 * 4px);
}

.level-picker.top-only {
  width: calc(5 * 44px + 4 * 4px);
}

.level-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.level-line {
  width: 100%;
  margin: 0;
  border: 0;
  border-top: 1px solid var(--color-border-primary);
}

.level-choice {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 5px;
  width: 44px;
  height: 48px;
  padding: 0;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--color-text-secondary);
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
  transition: background var(--transition-fast);
}

.level-choice:hover:not(.off) {
  background: var(--dock-chip-fill);
}

.level-choice.lit {
  box-shadow: inset 0 0 0 1.5px var(--color-primary);
  background: var(--dock-chip-fill);
}

.level-choice.off {
  opacity: 0.35;
  cursor: default;
}

.level-art {
  height: 20px;
  width: auto;
}

/* In one box, so the + and the dot line up whatever the font. */
.level-mark {
  height: 7px;
  width: auto;
}

.level-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 30px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  color: var(--upgrade-pill-gray-text);
  box-shadow: var(--upgrade-pill-rim);
}

.level-chip.max {
  color: #fff;
}
</style>
