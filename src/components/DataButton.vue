<script setup lang="ts">
/* The Teams page's Data button: opens the Data popup, which holds the backup
   files and Google Drive sync. A dot means the saved teams need a sync. The
   hover note says how the sync stands while Drive is connected or the dot
   shows, so the button keeps its name in a label of its own. */

import { computed } from 'vue'

import IconDatabase from '@/components/ui/IconDatabase.vue'
import { useDataPopup } from '@/composables/useDataPopup'
import { useDriveSync } from '@/composables/useDriveSync'
import { useI18nStore } from '@/stores/i18n'

const i18n = useI18nStore()
const { open } = useDataPopup()
const { account, needsPress, statusText, deleteAsk } = useDriveSync()

const note = computed(() =>
  account.value || needsPress.value.teams
    ? statusText.value || deleteAsk.value
    : i18n.t('app.data'),
)
</script>

<template>
  <button
    type="button"
    class="control-btn drive-dot-host"
    :title="note"
    :aria-label="i18n.t('app.data')"
    @click="open"
  >
    <IconDatabase :size="14" class="btn-icon" />
    <span class="btn-text">{{ i18n.t('app.data') }}</span>
    <span v-if="needsPress.teams" class="drive-dot drive-dot-corner" />
  </button>
</template>
