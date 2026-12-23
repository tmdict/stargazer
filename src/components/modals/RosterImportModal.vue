<script setup lang="ts">
/* The roster import: drop or paste screenshots of the game's hero roster
   screen, review what was read, name the roster and save it as a new one.
   State lives in useRosterImport, and closing the modal clears it, so each
   opening is a new import. The modal only renders and emits the finished
   roster upward. */

import { computed, ref, watch } from 'vue'

import ImportWindow from '@/components/import/ImportWindow.vue'
import RosterImportReview from '@/components/RosterImportReview.vue'
import { readStatus, unreadStatus, type ShotStatusView } from '@/components/import/shotStatus'
import { useRosterImport, type RosterImportShot } from '@/composables/useRosterImport'
import type { AttrRecord } from '@/lib/characters/attributes'
import { MAX_NAME_LENGTH } from '@/lib/names'
import { shotToCheck } from '@/lib/rosterImport'
import { useI18nStore } from '@/stores/i18n'
import { useRosters } from '@/stores/rosters'

const { show } = defineProps<{ show: boolean }>()

const emit = defineEmits<{
  close: []
  save: [name: string, heroes: Record<string, AttrRecord>]
}>()

const i18n = useI18nStore()
const rosters = useRosters()
const list = useRosterImport()
const { shots, plan, progress, setHero, setLevel, confirmAll } = list

const name = ref('')
watch(
  () => show,
  (open) => {
    if (!open) name.value = ''
  },
)

// A screenshot's card: unread, failed, or the cards it gave, those the scroll
// cut, which another screenshot has to show whole, and what the review asks
// about it.
const status = (shot: RosterImportShot): ShotStatusView => {
  const unread = unreadStatus(shot, i18n.t)
  if (unread) return unread
  const slots = shot.reading?.slots ?? []
  const read = slots.filter((s) => s.cell).length
  if (read === 0) return { text: i18n.t('app.roster-import-no-cards'), tone: 'error' }
  const cut = slots.filter((s) => s.kind === 'clipped').length
  const cards = i18n.t('app.roster-import-shot-cards', { count: read })
  return readStatus(
    cut ? [cards, i18n.t('app.roster-import-shot-cut', { cut })] : [cards],
    shotToCheck(plan.value, shot.id),
    i18n.t,
  )
}

const found = computed(() => {
  const { entries, unnamed } = plan.value
  if (!entries.length && !unnamed.length) return null
  return i18n.t('app.roster-import-found', { count: entries.length })
})
const toCheck = computed(
  () => plan.value.entries.filter((e) => e.check).length + plan.value.unnamed.length,
)
const heroCount = computed(() => Object.keys(plan.value.heroes).length)
const blocked = computed(
  () => progress.value !== null || plan.value.blocked || heroCount.value === 0,
)

const handleSave = (): void => {
  if (blocked.value) return
  emit('save', name.value.trim() || rosters.nextName, plan.value.heroes)
}
</script>

<template>
  <ImportWindow
    :show
    :list
    :title="i18n.t('app.roster-import-title')"
    :tip="i18n.t('app.roster-import-tip')"
    screen="roster"
    :columns="6"
    :status
    :found
    :to-check
    @close="emit('close')"
  >
    <template #review>
      <RosterImportReview
        :plan
        :shots
        @set-hero="setHero"
        @set-level="setLevel"
        @confirm-all="confirmAll"
      />
    </template>
    <template #footer>
      <label class="field name">
        <span class="field-label">{{ i18n.t('app.roster-name') }}</span>
        <input
          v-model="name"
          class="field-input"
          type="text"
          spellcheck="false"
          :maxlength="MAX_NAME_LENGTH"
          :placeholder="rosters.nextName"
        />
      </label>
      <button type="button" class="footer-btn danger" :disabled="blocked" @click="handleSave">
        {{ i18n.t('app.roster-import-save', { count: heroCount }) }}
      </button>
      <button type="button" class="footer-btn secondary" @click="emit('close')">
        {{ i18n.t('app.cancel') }}
      </button>
    </template>
  </ImportWindow>
</template>

<style scoped>
.footer .name {
  flex: 1 1 220px;
}

.footer .field-input {
  height: var(--import-control-height);
  padding-block: 0;
}
</style>
