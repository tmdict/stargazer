<script lang="ts">
import { isGeneratorFrom, type GeneratorFrom } from '@/lib/pvp/generator/handover'
import type { TeamModeKey, TeamVariantChoice } from '@/lib/teams/modes'

// The boards a set is drawn on: a map list of the mode, or the boards of the
// Arena or Teams page.
export type MapsChoice = TeamVariantChoice | GeneratorFrom
</script>

<script setup lang="ts">
/* The generator's roster bar, with the Teams page's mode and maps pickers
   for the boards to generate on and the lowest paragon a team may field.
   Picking or importing a roster makes it the active one, which the page edits
   in place. Under All heroes, once the heroes on screen differ from every hero
   at the top levels, Save shows with the unsaved-changes dot and makes a new
   roster of them under a name it asks for. */

import { computed, ref, watch } from 'vue'

import SlLowestParagon from './SlLowestParagon.vue'
import RosterMenu from '@/components/RosterMenu.vue'
import RosterTransferActions from '@/components/RosterTransferActions.vue'
import TeamModePicker from '@/components/teams/TeamModePicker.vue'
import TeamVariantPicker from '@/components/teams/TeamVariantPicker.vue'
import ControlButton from '@/components/ui/ControlButton.vue'
import IconSave from '@/components/ui/IconSave.vue'
import IconSparkle from '@/components/ui/IconSparkle.vue'
import NamePopover from '@/components/ui/NamePopover.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import type { Segment } from '@/components/ui/SegmentedPicker.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import UpgradeDockLabel from '@/components/ui/UpgradeDockLabel.vue'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import type { RostersExportFile } from '@/lib/rosters'
import { useI18nStore } from '@/stores/i18n'

const {
  busy,
  ready,
  waiting,
  pages = [],
  dirty,
  newName,
  exportFile,
} = defineProps<{
  busy: boolean
  ready: boolean
  // The Supreme League worker is still reading the data file.
  waiting: boolean
  // The Arena and Teams pages whose boards of the mode match no map list.
  pages?: readonly GeneratorFrom[]
  // Under All heroes, whether the heroes on screen differ from every hero.
  dirty: boolean
  newName: string
  exportFile?: () => RostersExportFile
}>()

const emit = defineEmits<{ generate: []; saveRoster: [name: string] }>()

const mode = defineModel<TeamModeKey>('mode', { required: true })
const maps = defineModel<MapsChoice>('maps', { required: true })
const lowestParagon = defineModel<number>('lowestParagon', { required: true })

const i18n = useI18nStore()

const pageChoices = computed((): Segment[] =>
  pages.map((page) => ({
    key: page,
    label: i18n.t(page === 'arena' ? 'app.arena' : 'app.teams'),
    tip: i18n.t(page === 'arena' ? 'app.sl-arena-maps-tip' : 'app.sl-teams-maps-tip'),
    selected: maps.value === page,
  })),
)

const selectPage = (key: string): void => {
  if (isGeneratorFrom(key)) maps.value = key
}

const naming = ref(false)
watch(
  () => dirty,
  () => (naming.value = false),
)

const {
  anchor: tipEl,
  payload: tipShown,
  onMouseEnter: showTip,
  onMouseLeave: hideTip,
} = useHoverTooltip()

const save = (): void => {
  hideTip()
  naming.value = true
}
</script>

<template>
  <div class="sl-bar wide-controls">
    <span class="sl-bar-group sl-bar-roster">
      <UpgradeDockLabel>{{ i18n.t('app.sl-roster') }}</UpgradeDockLabel>
      <PageControlsItem place="top" grow><RosterMenu /></PageControlsItem>
      <PageControlsItem place="top" v-slot="{ placed }">
        <NamePopover
          v-if="dirty"
          v-model:open="naming"
          :label="i18n.t('app.roster-name')"
          :name="newName"
          @commit="emit('saveRoster', $event)"
        >
          <ControlButton
            compact
            solid
            :label="i18n.t('app.save')"
            @click="save"
            @mouseenter="showTip"
            @mouseleave="hideTip"
          >
            <template #icon>
              <span v-if="!placed" class="dirty-dot" />
              <IconSave :size="13" class="btn-icon" />
            </template>
          </ControlButton>
        </NamePopover>
      </PageControlsItem>
    </span>
    <span class="sl-bar-group">
      <RosterTransferActions :export-file drive-place="more" />
    </span>
    <span class="sl-bar-group">
      <PageControlsItem place="settings">
        <TeamModePicker :active-mode="mode" @switch-mode="mode = $event" />
        <TeamVariantPicker
          :active-mode="mode"
          :match="isGeneratorFrom(maps) ? null : maps"
          :source-id="null"
          :has-content="false"
          :custom="pageChoices"
          @select-variant="maps = $event"
          @select-custom="selectPage"
        />
        <SlLowestParagon v-model="lowestParagon" />
      </PageControlsItem>
    </span>
    <PageControlsItem place="bar">
      <ControlButton
        class="generate-btn"
        wide-class="solid-btn sl-action"
        solid
        with-icon
        :label="
          i18n.t(busy ? 'app.sl-generating' : waiting ? 'app.sl-getting-ready' : 'app.sl-generate')
        "
        :disabled="!ready || busy"
        :aria-busy="busy"
        @click="emit('generate')"
      >
        <template #icon>
          <IconSparkle :size="16" class="generate-sparkle" aria-hidden="true" />
        </template>
      </ControlButton>
    </PageControlsItem>
    <TooltipPopup v-if="tipShown && tipEl" :target-element="tipEl">
      <template #content>{{ i18n.t('app.sl-save-roster-tip') }}</template>
    </TooltipPopup>
  </div>
</template>

<style scoped>
.sl-bar,
.sl-bar-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
}

.sl-bar {
  column-gap: var(--spacing-lg);
}

.sl-bar-group:not(.sl-bar-roster) {
  gap: var(--control-group-gap);
}

.generate-sparkle {
  margin-left: -3px;
}
</style>
