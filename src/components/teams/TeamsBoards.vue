<script setup lang="ts">
/* The Teams grid panel: the team title line (document-style name with inline
   source-team rename, plus save state), the control bar (mode and type pickers
   + display toggles, then team save actions + the side-load menu + share
   actions), and the horizontally-scrolling row of boards. It's the #teams
   panel of TeamsView's outer TabView; the tab strip and the side panel live in
   TeamsView. Boards bind to their own context. */

import { computed } from 'vue'

import GridBoard from '@/components/grid/GridBoard.vue'
import GridControls from '@/components/grid/GridControls.vue'
import BoardsRow from '@/components/teams/BoardsRow.vue'
import ImageStitcherButton from '@/components/teams/ImageStitcherButton.vue'
import TeamImportButton from '@/components/teams/TeamImportButton.vue'
import TeamLoadMenu from '@/components/teams/TeamLoadMenu.vue'
import TeamModePicker from '@/components/teams/TeamModePicker.vue'
import TeamSaveActions from '@/components/teams/TeamSaveActions.vue'
import TeamVariantPicker from '@/components/teams/TeamVariantPicker.vue'
import HelpLink from '@/components/ui/HelpLink.vue'
import PageControls from '@/components/ui/PageControls.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import RenameButton from '@/components/ui/RenameButton.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import type { GridInfoView } from '@/composables/useGridInfoPrefs'
import { useGridSwap } from '@/composables/useGridSwap'
import { useInfoTip } from '@/composables/useInfoTip'
import { useInlineRename } from '@/composables/useInlineRename'
import { MAX_NAME_LENGTH } from '@/lib/names'
import {
  TEAM_MODES,
  type TeamModeKey,
  type TeamVariantChoice,
  type VariantMatch,
} from '@/lib/teams/modes'
import type { TeamImportPlan } from '@/lib/teams/teamImport'
import { useGrids } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'
import type { Breakpoint } from '@/utils/breakpoints'

const { sourceName, dirty, pendingName } = defineProps<{
  activeMode: TeamModeKey
  // The live boards' type (null = custom maps) and whether any board holds
  // anything, for the type picker and its confirm.
  variant: VariantMatch
  boardsHaveContent: boolean
  // Effective grid-info visibility, derived by TeamsView from the shared pref.
  info: GridInfoView
  // Title-line and save-action state: source id and name (null = unsaved),
  // content-dirty flag, the popover's suggested auto-name, and a match import's
  // record name, shown as the title until the boards are saved under it.
  sourceId: string | null
  sourceName: string | null
  dirty: boolean
  suggestedName: string
  pendingName: string | null
  // Mobile: tap a cell to target it for the picker sheet; desktop: the on-grid popup.
  tapMode: boolean
  // Whether the Wrap toggle shows: modes of four or five boards, above the
  // narrow (sheet) view.
  canWrap: boolean
  breakpoint: Breakpoint
}>()

// Display flags are owned by TeamsView (the share link serializes them, the URL
// restore sets them); GridControls writes them and every board reads them.
const showPerspective = defineModel<boolean>('showPerspective', { required: true })
const showSkills = defineModel<boolean>('showSkills', { required: true })
const wrap = defineModel<boolean>('wrap', { required: true })

const emit = defineEmits<{
  copyLink: []
  copyImage: []
  download: []
  switchMode: [mode: TeamModeKey]
  selectVariant: [choice: TeamVariantChoice]
  newTeam: []
  save: []
  saveAsNew: [name: string]
  rename: [name: string]
  importMatch: [plan: TeamImportPlan, name: string]
}>()

const grids = useGrids()
const i18n = useI18nStore()

// The dot beside the title: unsaved edits, or a match import's record name
// still waiting for a free save slot.
const titleStatus = computed(() =>
  dirty
    ? i18n.t('app.unsaved-changes')
    : sourceName === null && pendingName !== null
      ? i18n.t('app.unsaved-team')
      : null,
)
const { dragging: swapDragging, dragPosition: swapDragPosition } = useGridSwap()

// The title is a single rename target, so the composable's per-card key is a
// constant. Only a saved source has a name to edit.
const {
  editingKey: renaming,
  editingName: renameValue,
  setInput: setRenameInput,
  start,
  commit: commitRename,
  onKeydown: renameKeydown,
} = useInlineRename({
  currentName: () => sourceName,
  rename: (_key, name) => emit('rename', name),
})

const startRename = (): void => {
  if (sourceName !== null) void start('source', sourceName)
}

// The status text beside the dirty dot is hidden on mobile, so the dot needs
// a tap path to its explanation.
const {
  anchor: unsavedTipAnchor,
  hoverOpen: unsavedTipOpen,
  hoverClose: unsavedTipClose,
  toggle: unsavedTipToggle,
} = useInfoTip()

// A pre-rendered page knows neither the window nor how many boards the visitor
// has open, so it holds their place empty.
const baked = import.meta.env.SSR
</script>

<template>
  <div class="teams-boards">
    <PageControls>
      <div class="team-title-row wide-controls">
        <PageControlsItem place="top" grow>
          <span class="team-title-wrap">
            <input
              v-if="renaming !== null"
              :ref="setRenameInput"
              v-model="renameValue"
              class="team-title-input"
              type="text"
              :maxlength="MAX_NAME_LENGTH"
              spellcheck="false"
              :aria-label="i18n.t('app.team-name')"
              @keydown="renameKeydown"
              @blur="commitRename"
            />
            <template v-else>
              <span class="team-title" :class="{ unsaved: sourceName === null }">
                {{ sourceName ?? pendingName ?? i18n.t('app.unsaved-team') }}
              </span>
              <RenameButton v-if="sourceName !== null" class="title-rename" @click="startRename" />
            </template>
            <PageControlsItem place="note">
              <HelpLink class="title-help" section="teams" />
            </PageControlsItem>
            <span
              v-if="titleStatus"
              class="team-title-status"
              @mouseenter="unsavedTipOpen"
              @mouseleave="unsavedTipClose"
              @click="unsavedTipToggle"
            >
              <span class="dirty-dot" />
              <span class="status-text">{{ titleStatus }}</span>
            </span>
          </span>
        </PageControlsItem>
      </div>

      <GridControls
        :generator-from="activeMode"
        :show-wrap-toggle="canWrap"
        :show-format-menu="TEAM_MODES[activeMode].allowSynergy"
        confirm-clear
        show-data-button
        v-model:wrap="wrap"
        v-model:show-perspective="showPerspective"
        v-model:show-skills="showSkills"
        v-model:team-view="grids.teamView"
        @copy-link="emit('copyLink')"
        @copy-image="emit('copyImage')"
        @download="emit('download')"
      >
        <template #toggles-start>
          <TeamModePicker :active-mode @switch-mode="emit('switchMode', $event)" />
          <TeamVariantPicker
            :active-mode
            :match="variant"
            :source-id
            :has-content="boardsHaveContent"
            @select-variant="emit('selectVariant', $event)"
          />
        </template>
        <template #actions-start>
          <TeamSaveActions
            :has-source="sourceName !== null"
            :suggested-name
            :active-mode
            :variant
            :source-id
            @new-team="emit('newTeam')"
            @save="emit('save')"
            @save-as-new="emit('saveAsNew', $event)"
          />
          <PageControlsItem place="more"><TeamLoadMenu :active-mode /></PageControlsItem>
          <PageControlsItem place="more">
            <TeamImportButton
              v-if="TEAM_MODES[activeMode].canImport"
              :active-mode
              :variant
              @import-match="(plan, name) => emit('importMatch', plan, name)"
            />
          </PageControlsItem>
          <PageControlsItem place="more"><ImageStitcherButton /></PageControlsItem>
        </template>
      </GridControls>

      <div v-if="baked" class="boards-room" />
      <BoardsRow v-else :wrap :breakpoint>
        <GridBoard
          v-for="ctx in grids.contexts"
          :key="ctx.id"
          :context="ctx"
          :info
          :show-skills
          :tap-mode
        />
      </BoardsRow>
    </PageControls>

    <!-- Cursor-following label for the desktop swap drag; teleported so the
         scroll container's overflow can't clip it. -->
    <Teleport to="body">
      <div
        v-if="swapDragging"
        class="swap-drag-ghost"
        :style="{ left: `${swapDragPosition.x}px`, top: `${swapDragPosition.y}px` }"
      >
        {{ i18n.t('app.swap') }}
      </div>
    </Teleport>

    <TooltipPopup v-if="unsavedTipAnchor" :target-element="unsavedTipAnchor" max-width="260px">
      <template #content>{{ titleStatus }}</template>
    </TooltipPopup>
  </div>
</template>

<style scoped>
/* Keeps what follows the boards below the screen until they are drawn. */
.boards-room {
  height: 100vh;
}

.team-title-row {
  display: flex;
  justify-content: center;
  padding-bottom: var(--spacing-lg);
}

.team-title-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  max-width: max(min(60vw, 480px), calc(100% - 2 * 150px));
}

.team-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.team-title.unsaved {
  color: var(--color-text-secondary);
}

.title-rename {
  margin-left: var(--spacing-xs);
}

.title-help {
  margin-left: var(--spacing-sm);
}

.team-title-input {
  font: inherit;
  width: min(60vw, 320px);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-small);
  padding: 0 4px;
  background: var(--color-bg-raised);
}

.team-title,
.team-title-input {
  font-size: 1.3rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: var(--color-text-primary);
}

.team-title-input:focus {
  outline: none;
}

.team-title-status {
  position: absolute;
  left: calc(100% + 12px);
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  white-space: nowrap;
}

/* On a phone the title is the wide control of the first row (PageControls). */
@media (max-width: 768px) {
  .team-title-wrap {
    max-width: none;
    height: var(--phone-control-height);
    padding: 0 var(--spacing-xs) 0 var(--phone-control-padding);
    border: 1.5px solid var(--color-border-primary);
    border-radius: 999px;
    background: var(--color-bg-raised);
  }
  .team-title,
  .team-title-input {
    flex: 1;
    min-width: 0;
    font-size: max(0.9rem, var(--field-min-font-size));
  }
  .team-title-status {
    position: static;
    transform: none;
    padding: var(--spacing-sm);
  }
  .team-title-status .status-text {
    display: none;
  }
}

.teams-boards :deep(.grid-controls) {
  margin-top: 0;
}

.swap-drag-ghost {
  position: fixed;
  z-index: 1000;
  transform: translate(-50%, -50%);
  pointer-events: none;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #fff;
  background: var(--color-primary);
  border-radius: var(--radius-medium);
  padding: var(--spacing-xs) var(--spacing-md);
  box-shadow: var(--shadow-float);
}
</style>
