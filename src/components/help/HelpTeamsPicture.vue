<script setup lang="ts">
import { computed } from 'vue'

import HelpBoard from '@/components/help/HelpBoard.vue'
import HelpMock from '@/components/help/HelpMock.vue'
import HelpScene from '@/components/help/HelpScene.vue'
import SavedTeamsSearch from '@/components/teams/SavedTeamsSearch.vue'
import TeamModePicker from '@/components/teams/TeamModePicker.vue'
import TeamVariantPicker from '@/components/teams/TeamVariantPicker.vue'
import ControlButton from '@/components/ui/ControlButton.vue'
import IconCopy from '@/components/ui/IconCopy.vue'
import IconDownload from '@/components/ui/IconDownload.vue'
import IconEdit from '@/components/ui/IconEdit.vue'
import IconFilePlus from '@/components/ui/IconFilePlus.vue'
import IconFolderOpen from '@/components/ui/IconFolderOpen.vue'
import IconImagePlus from '@/components/ui/IconImagePlus.vue'
import IconSave from '@/components/ui/IconSave.vue'
import IconSavePlus from '@/components/ui/IconSavePlus.vue'
import IconSparkle from '@/components/ui/IconSparkle.vue'
import IconSwap from '@/components/ui/IconSwap.vue'
import IconTiles from '@/components/ui/IconTiles.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import { HELP_TEAM_BOARDS } from '@/components/help/teamBoards'
import { useHelpLocale } from '@/composables/useHelpLocale'
import { appLabel, curatedHeroName } from '@/utils/skillLabels'

const lang = useHelpLocale()
const label = (key: string): string => appLabel(key, lang.value)

const TEAM_NAME = 'Team 1'

const SEARCH_HERO = 'frieren'
const searchPicks = computed(() => [
  { kind: 'hero' as const, slug: SEARCH_HERO, label: curatedHeroName(SEARCH_HERO, lang.value) },
])
</script>

<template>
  <HelpScene>
    <template #from>
      <HelpMock :caption="label('teams')">
        <div class="wide-controls">
          <PageControlsItem place="top" grow v-slot="{ placed }">
            <div class="help-mock-title" :class="{ placed }">
              {{ TEAM_NAME }} <IconEdit v-if="placed" :size="12" />
            </div>
          </PageControlsItem>
        </div>
        <div class="help-mock-bar centered wide-controls">
          <PageControlsItem place="settings">
            <TeamModePicker active-mode="5v5" :lang />
            <TeamVariantPicker
              active-mode="5v5"
              match="sl"
              :source-id="null"
              :has-content="false"
              :lang
            />
          </PageControlsItem>
        </div>
        <div class="help-mock-bar centered wide-controls">
          <PageControlsItem place="top">
            <ControlButton variant="danger" text :label="label('new')">
              <template #icon><IconFilePlus :size="13" class="btn-icon" /></template>
            </ControlButton>
          </PageControlsItem>
          <PageControlsItem place="bar" v-slot="{ placed }">
            <ControlButton
              v-if="placed"
              class="generate-btn"
              solid
              with-icon
              :label="label('sl-generate')"
            >
              <template #icon><IconSparkle :size="16" class="generate-sparkle" /></template>
            </ControlButton>
            <ControlButton solid text :label="label('save')">
              <template #icon><IconSave :size="13" class="btn-icon" /></template>
            </ControlButton>
          </PageControlsItem>
          <PageControlsItem place="more">
            <ControlButton variant="secondary" :label="label('save-as-new')">
              <template #icon><IconSavePlus :size="13" class="btn-icon" /></template>
            </ControlButton>
            <ControlButton variant="secondary" :label="label('load')">
              <template #icon><IconFolderOpen :size="13" class="btn-icon" /></template>
            </ControlButton>
            <ControlButton variant="secondary" icon-only :label="label('import-title')">
              <template #icon><IconImagePlus :size="14" class="btn-icon" /></template>
            </ControlButton>
          </PageControlsItem>
        </div>
        <div class="help-boards">
          <span
            v-for="(tokens, i) in HELP_TEAM_BOARDS"
            :key="i"
            class="help-board-card"
            :class="{ active: i === 0 }"
          >
            <HelpBoard :tokens />
            <span class="help-rounds">
              <span class="help-round neutral"><IconTiles :size="14" /></span>
              <span class="help-round"><IconSwap :size="11" /></span>
            </span>
          </span>
        </div>
      </HelpMock>
    </template>

    <template #to>
      <HelpMock :caption="label('saved')">
        <div class="help-mock-bar">
          <SavedTeamsSearch
            class="help-search"
            model-value=""
            :picks="searchPicks"
            :suggestions="[]"
          />
        </div>
        <div class="help-card">
          <span class="help-card-thumb">
            <HelpBoard
              v-for="(tokens, i) in HELP_TEAM_BOARDS"
              :key="i"
              :tokens
              :ring="SEARCH_HERO"
            />
          </span>
          <span class="help-card-name">{{ TEAM_NAME }} <IconEdit :size="11" /></span>
          <span class="help-card-tags"><span>5V5</span><span>SL</span></span>
          <span class="help-card-actions">
            <span class="primary">{{ label('load') }}</span>
            <span>{{ label('duplicate') }}</span>
            <span class="icon"><IconCopy :size="11" /></span>
            <span class="icon"><IconDownload :size="11" /></span>
            <span class="danger">{{ label('delete') }}</span>
          </span>
        </div>
      </HelpMock>
    </template>
  </HelpScene>
</template>

<style scoped>
.help-mock-title {
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: 600;
  text-align: center;
}

.help-mock-title.placed {
  margin: 0;
  text-align: left;
}

.help-mock-title svg {
  color: var(--color-text-secondary);
}

.help-search {
  flex: 1;
  min-width: 0;
}

.help-boards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.help-board-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 6px;
  border: 2px solid transparent;
  border-radius: var(--radius-large);
}

.help-board-card.active {
  border-color: var(--color-primary);
}

.help-board-card .help-board,
.help-card-thumb .help-board {
  width: 100%;
}

.help-rounds {
  display: flex;
  gap: 6px;
}

.help-round {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--color-primary);
  color: #fff;
}

.help-round.neutral {
  background: var(--color-neutral);
}

.help-card {
  display: flex;
  flex-direction: column;
  padding: 10px;
  background: var(--color-bg-primary);
  border: 1.5px solid var(--color-primary);
  border-radius: var(--radius-large);
}

.help-card-thumb {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 8px;
  background: var(--color-bg-inset);
  border-radius: var(--radius-medium);
}

.help-card-name {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 10px 0 6px;
  font-weight: 700;
}

.help-card-name svg {
  color: var(--color-text-secondary);
}

.help-card-tags {
  display: flex;
  gap: 5px;
}

.help-card-tags span {
  padding: 0 8px;
  border: 1.5px solid var(--color-primary);
  border-radius: 999px;
  color: var(--color-primary);
  font-size: 0.72rem;
  font-weight: 700;
}

.help-card-actions {
  display: flex;
  gap: 6px;
  margin-top: 10px;
}

.help-card-actions span {
  display: inline-grid;
  place-items: center;
  padding: 4px 10px;
  background: var(--color-bg-raised);
  border: 1.5px solid var(--color-border-primary);
  border-radius: var(--radius-medium);
  color: var(--color-text-secondary);
  font-size: 0.8rem;
  font-weight: 700;
}

.help-card-actions .primary {
  flex: 1;
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: #fff;
}

.help-card-actions .danger {
  flex: 1;
  border-color: var(--color-danger-text);
  color: var(--color-danger-text);
}

.help-card-actions .icon {
  padding: 4px 7px;
}
</style>
