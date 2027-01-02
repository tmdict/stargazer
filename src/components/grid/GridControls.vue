<script setup lang="ts">
import { computed } from 'vue'

import DataButton from '@/components/DataButton.vue'
import GridFormatMenu from '@/components/grid/GridFormatMenu.vue'
import GridGenerateButton from '@/components/grid/GridGenerateButton.vue'
import GridInfoToggle from '@/components/grid/GridInfoToggle.vue'
import GridSkillsToggle from '@/components/grid/GridSkillsToggle.vue'
import ClearButton, { type ClearSide } from '@/components/ui/ClearButton.vue'
import ControlButton from '@/components/ui/ControlButton.vue'
import IconCopy from '@/components/ui/IconCopy.vue'
import IconDownload from '@/components/ui/IconDownload.vue'
import IconLink from '@/components/ui/IconLink.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import ToggleChip from '@/components/ui/ToggleChip.vue'
import { useSelectionState } from '@/composables/useSelectionState'
import type { GeneratorFrom } from '@/lib/pvp/generator/handover'
import { Team } from '@/lib/types/team'
import { useGrids } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'

const i18n = useI18nStore()
const grids = useGrids()
const { handleClearAll, handleClearSide } = useSelectionState()

const showPerspective = defineModel<boolean>('showPerspective', { required: true })
const showSkills = defineModel<boolean>('showSkills', { required: true })
const teamView = defineModel<boolean>('teamView')
// Boards-layout toggle, bound only by the Teams page (gated by showWrapToggle).
const wrap = defineModel<boolean>('wrap')

defineProps<{
  // The page Generate's link names to the generator page.
  generatorFrom: GeneratorFrom
  // When true, the Team View toggle is shown but locked (the Map Editor, where
  // team view doesn't apply).
  disableTeamView?: boolean
  // Hides Generate and Clear (the Map Editor doesn't place characters).
  hideTeamControls?: boolean
  // Hides Generate alone (an Honor Duel board: formations come from Arena records).
  hideGenerate?: boolean
  // The Opening list, which shows the skills in its own way. On a phone its step
  // buttons take the place of Generate and Clear in the bar, and the settings join
  // the top row, so that board and step fit one screen.
  opening?: boolean
  // Shows the "Wrap" boards-layout toggle (Teams only); the Arena never renders it.
  showWrapToggle?: boolean
  // Hides the Grid Info chip (map-editor painting suppresses every grid-info
  // surface, so a live-looking chip would misrepresent the board).
  hideGridInfo?: boolean
  // Shows the Format menu (Arena team tabs; Teams 1v1 mode only).
  showFormatMenu?: boolean
  // Clear asks twice, and offers one side (Teams only). On a phone it always asks.
  confirmClear?: boolean
  // Shows the Data button after Download (Teams only).
  showDataButton?: boolean
}>()

const emit = defineEmits<{
  copyLink: []
  copyImage: []
  download: []
}>()

// The toggle presents the inverse: checked = flat = perspective off
const flatView = computed({
  get: () => !showPerspective.value,
  set: (flat) => (showPerspective.value = !flat),
})

// Team view hides the enemy half, so its side choice goes too. The plain Clear
// still empties both sides.
const clearSides = computed((): ClearSide[] =>
  [Team.ALLY, Team.ENEMY]
    .filter((team) => team === Team.ALLY || !teamView.value)
    .map((team) => ({ team, disabled: !grids.sideHasContent(team, 'all') })),
)

const boardsKey = computed(() =>
  grids.contexts.map((ctx) => `${ctx.id}:${ctx.kind}:${ctx.currentMap}`).join(' '),
)
</script>

<template>
  <div class="grid-controls wide-controls">
    <!-- Row 1: grid display toggles (plus the page's own, e.g. the mode picker) -->
    <div class="controls-row controls-toggles">
      <PageControlsItem :place="opening ? 'top' : 'settings'">
        <slot name="toggles-start" />
        <ToggleChip v-if="showWrapToggle" v-model="wrap" :label="i18n.t('app.wrap')" />
        <GridInfoToggle v-if="!hideGridInfo" />
        <GridSkillsToggle v-if="!opening" v-model="showSkills" />
        <GridFormatMenu v-if="showFormatMenu" />
        <!-- In the plain view they would change nothing on the board. -->
        <template v-if="!grids.plainView">
          <ToggleChip v-model="flatView" :label="i18n.t('app.flat')" />
          <ToggleChip v-model="grids.inverted" :label="i18n.t('app.invert')" />
          <ToggleChip
            v-model="teamView"
            :disabled="disableTeamView"
            :label="i18n.t('app.team-view')"
          />
        </template>
      </PageControlsItem>
    </div>

    <!-- Row 2: action buttons (plus the page's own, e.g. team save actions). Each
         group keeps to one line, so a narrow row breaks between the groups. -->
    <div class="controls-row controls-actions">
      <span v-if="$slots['actions-start']" class="actions-group">
        <slot name="actions-start" />
      </span>
      <span class="actions-group">
        <GridGenerateButton
          v-if="!hideTeamControls && !hideGenerate"
          :from="generatorFrom"
          :in-menu="opening"
        />
        <PageControlsItem place="bar">
          <ControlButton
            :label="i18n.t('app.link')"
            :title="i18n.t('app.link')"
            @click="emit('copyLink')"
          >
            <template #icon><IconLink :size="14" class="btn-icon" /></template>
          </ControlButton>
          <ControlButton
            :label="i18n.t('app.copy')"
            :title="i18n.t('app.copy')"
            @click="emit('copyImage')"
          >
            <template #icon><IconCopy :size="14" class="btn-icon" /></template>
          </ControlButton>
          <ControlButton
            :label="i18n.t('app.download')"
            :title="i18n.t('app.download')"
            @click="emit('download')"
          >
            <template #icon><IconDownload :size="14" class="btn-icon" /></template>
          </ControlButton>
        </PageControlsItem>
        <PageControlsItem place="more">
          <DataButton v-if="showDataButton" />
        </PageControlsItem>
        <PageControlsItem :place="opening ? 'danger' : 'bar'" v-slot="{ placed }">
          <!-- The key drops a first press once the boards or the layout change. -->
          <ClearButton
            v-if="!hideTeamControls"
            :key="`${placed} ${boardsKey}`"
            :confirm-first="confirmClear || placed"
            :sides="confirmClear ? clearSides : undefined"
            @click="handleClearAll"
            @clear-side="handleClearSide"
          />
        </PageControlsItem>
      </span>
    </div>
  </div>
</template>

<style scoped>
.grid-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  margin-top: var(--spacing-lg);
}

.controls-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: var(--spacing-md);
}

.controls-toggles {
  gap: 10px;
}

.controls-actions {
  --control-height: var(--control-height-compact);
}

.actions-group {
  display: inline-flex;
  align-items: center;
  gap: inherit;
}

@media (max-width: 1599px) {
  .controls-row {
    gap: var(--spacing-sm);
  }
  .controls-toggles {
    gap: 6px;
  }
}
</style>
