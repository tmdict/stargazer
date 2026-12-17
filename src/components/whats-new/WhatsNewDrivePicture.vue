<script setup lang="ts">
/* Google Drive sync in small: the Teams page's button row with its Data
   button, and the Data popup with the two libraries' backup files and the
   Google Drive card. */

import HelpBoard from '@/components/help/HelpBoard.vue'
import HelpMock from '@/components/help/HelpMock.vue'
import HelpScene from '@/components/help/HelpScene.vue'
import IconCopy from '@/components/ui/IconCopy.vue'
import IconDatabase from '@/components/ui/IconDatabase.vue'
import IconDownload from '@/components/ui/IconDownload.vue'
import IconGoogleDrive from '@/components/ui/IconGoogleDrive.vue'
import IconLink from '@/components/ui/IconLink.vue'
import IconUpload from '@/components/ui/IconUpload.vue'
import { HELP_TEAM_BOARDS } from '@/components/help/teamBoards'
import { useHelpLocale } from '@/composables/useHelpLocale'
import { appLabel } from '@/utils/skillLabels'

const lang = useHelpLocale()
const label = (key: string): string => appLabel(key, lang.value)

const LIBRARIES = ['saved-teams', 'rosters']
</script>

<template>
  <HelpScene>
    <template #from>
      <HelpMock :caption="label('teams')">
        <div class="help-mock-bar centered">
          <span class="control-btn">
            <IconLink :size="13" class="btn-icon" /><span class="btn-text">{{
              label('link')
            }}</span>
          </span>
          <span class="control-btn">
            <IconCopy :size="13" class="btn-icon" /><span class="btn-text">{{
              label('copy')
            }}</span>
          </span>
          <span class="control-btn">
            <IconDownload :size="13" class="btn-icon" /><span class="btn-text">{{
              label('download')
            }}</span>
          </span>
          <span class="control-btn subject">
            <IconDatabase :size="13" class="btn-icon" /><span class="btn-text">{{
              label('data')
            }}</span>
          </span>
        </div>
        <div class="boards">
          <HelpBoard v-for="(tokens, i) in HELP_TEAM_BOARDS" :key="i" :tokens />
        </div>
      </HelpMock>
    </template>

    <template #to>
      <HelpMock :caption="label('data')" class="dark-content" data-theme="dark">
        <div class="libraries">
          <div v-for="key in LIBRARIES" :key class="card">
            <span class="card-title">{{ label(key) }}</span>
            <span class="card-actions">
              <span class="glass-button help-sl-action">
                <IconUpload :size="11" />{{ label('import') }}
              </span>
              <span class="solid-btn help-sl-action">
                <IconDownload :size="11" />{{ label('export') }}
              </span>
            </span>
          </div>
        </div>
        <div class="card">
          <span class="card-title">
            <IconGoogleDrive :size="15" />{{ label('google-drive') }}
          </span>
          <span class="card-actions">
            <span class="solid-btn help-sl-action">{{ label('connect-google-drive') }}</span>
          </span>
        </div>
      </HelpMock>
    </template>
  </HelpScene>
</template>

<style scoped>
.boards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.boards .help-board {
  width: 100%;
}

.subject {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 35%, transparent);
}

.libraries {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 8px;
}

.card {
  display: grid;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid var(--panel-dark-edge);
  border-radius: var(--radius-medium);
  background: var(--reading-picture);
}

.card-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 700;
}

.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
