<script setup lang="ts">
/* Who Would Win?'s import: drop or paste screenshots of the Supreme League's
   knockout matchup list, review what was read, and Save it into the five games. State
   lives in useWwwImport, and closing the modal clears it, so each opening is
   a new import. The modal only renders and emits the games upward. */

import { computed } from 'vue'

import WwwImportReview from '@/components/guide/www/WwwImportReview.vue'
import ImportWindow from '@/components/import/ImportWindow.vue'
import { readStatus, unreadStatus, type ShotStatusView } from '@/components/import/shotStatus'
import { useToast } from '@/composables/useToast'
import { useWwwImport, type WwwImportShot } from '@/composables/useWwwImport'
import { WWW_GAMES, type WwwGame } from '@/lib/pvp/www/match'
import { shotToCheck } from '@/lib/pvp/www/wwwImport'
import { useI18nStore } from '@/stores/i18n'

defineProps<{ show: boolean }>()

const emit = defineEmits<{
  close: []
  fill: [games: (WwwGame | null)[]]
}>()

const i18n = useI18nStore()
const { show: toast } = useToast()
const list = useWwwImport()
const { shots, plan, progress, setHero, setLevel, setArtifact, confirmAll } = list

// A screenshot's card: unread, failed, or the games it shows, those whose cards
// are cut off, which another screenshot has to show whole, and what the review
// asks about it.
const status = (shot: WwwImportShot): ShotStatusView => {
  const unread = unreadStatus(shot, i18n.t)
  if (unread) return unread
  const panels = shot.reading?.panels ?? []
  if (!panels.length) return { text: i18n.t('app.www-import-no-games'), tone: 'error' }
  const cut = panels.filter((p) => !p.blue.cards && !p.red.cards).length
  const games = i18n.t('app.www-import-shot-games', {
    games: (plan.value.numbers[shot.id] ?? []).join(', '),
  })
  return readStatus(
    cut ? [games, i18n.t('app.www-import-shot-cut', { cut })] : [games],
    shotToCheck(plan.value, shot.id),
    i18n.t,
  )
}

const games = computed(() => WWW_GAMES - plan.value.missing.length)
const found = computed(() =>
  games.value || plan.value.otherMatch
    ? i18n.t('app.www-import-found', { count: games.value })
    : null,
)
const blocked = computed(() => progress.value !== null || plan.value.blocked || games.value === 0)

const handleSave = (): void => {
  if (blocked.value) return
  const { raised } = plan.value
  if (raised) toast(i18n.t('app.www-unrecorded-imported', { count: raised }), 'info', 6000)
  emit('fill', plan.value.fill)
}
</script>

<template>
  <ImportWindow
    :show
    :list
    :title="i18n.t('app.www-import-title')"
    :tip="i18n.t('app.www-import-tip')"
    screen="matchup"
    :columns="5"
    :status
    :found
    :to-check="plan.toCheck"
    @close="emit('close')"
  >
    <template #review>
      <WwwImportReview
        :plan
        :shots
        @set-hero="setHero"
        @set-level="setLevel"
        @set-artifact="setArtifact"
        @confirm-all="confirmAll"
      />
    </template>
    <template #footer>
      <button type="button" class="footer-btn danger" :disabled="blocked" @click="handleSave">
        {{ i18n.t('app.save') }}
      </button>
      <button type="button" class="footer-btn secondary" @click="emit('close')">
        {{ i18n.t('app.cancel') }}
      </button>
    </template>
  </ImportWindow>
</template>
