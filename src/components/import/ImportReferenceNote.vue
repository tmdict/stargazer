<script setup lang="ts">
/* Whether the reference pictures an import reads with are in. When they could
   not be loaded, Retry loads them again and reads the screenshots left waiting
   for them. */

import type { ReferenceStatus } from '@/composables/useImportEngine'
import { useI18nStore } from '@/stores/i18n'

defineProps<{ status: ReferenceStatus }>()

const emit = defineEmits<{ retry: [] }>()

const i18n = useI18nStore()
</script>

<template>
  <span v-if="status === 'loading'" class="note">
    {{ i18n.t('app.import-references-loading') }}
  </span>
  <template v-else-if="status === 'failed'">
    <span class="note error">{{ i18n.t('app.import-failed-references') }}</span>
    <button type="button" class="link-btn" @click="emit('retry')">{{ i18n.t('app.retry') }}</button>
  </template>
</template>
