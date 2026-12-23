<script setup lang="ts" generic="S extends ListShot">
/* The window of an import that reads one kind of screenshot (the roster, Who
   Would Win?): what it reads, the screenshots added and how far each is, then
   the import's own review and footer. Each opening is a new import: opening
   loads the references, and closing clears the screenshots. */

import { computed, watch } from 'vue'

import ImportLearnedReset from '@/components/import/ImportLearnedReset.vue'
import ImportProgress from '@/components/import/ImportProgress.vue'
import ImportReferenceNote from '@/components/import/ImportReferenceNote.vue'
import ImportScreenThumb from '@/components/import/ImportScreenThumb.vue'
import ImportShotCard from '@/components/import/ImportShotCard.vue'
import BaseModal from '@/components/modals/BaseModal.vue'
import ImageDropZone from '@/components/ui/ImageDropZone.vue'
import type { ShotStatusView } from '@/components/import/shotStatus'
import { useArmedConfirm } from '@/composables/useArmedConfirm'
import type { ImportShotList, ListShot } from '@/composables/useImportShotList'
import { usePasteImages } from '@/composables/usePasteImages'
import { useToast } from '@/composables/useToast'
import { useI18nStore } from '@/stores/i18n'

import '@/styles/import.css'

const { show, list, tip } = defineProps<{
  show: boolean
  // The import's own, the same for as long as the window is mounted.
  list: ImportShotList<S>
  title: string
  // Marks what it bolds with **, so a translation keeps its own stress.
  tip: string
  screen: 'roster' | 'matchup'
  // Screenshots, and cards of the review, in a row on a wide window.
  columns: number
  status: (shot: S) => ShotStatusView
  // What the screenshots gave, over the review; null with nothing to review.
  found: string | null
  toCheck: number
}>()

const emit = defineEmits<{ close: [] }>()

defineSlots<{ review(): unknown; footer(): unknown }>()

const i18n = useI18nStore()
const { error } = useToast()
const { shots, referenceStatus, learnedCount, progress } = list

const tipParts = computed(() => tip.split('**'))

watch(
  () => show,
  (open) => {
    if (open) void list.ensureReferences()
    else list.clearImport()
  },
  { immediate: true },
)

const handleAdd = async (files: File[]): Promise<void> => {
  const { added, refused, skipped, closed } = await list.addFiles(files)
  if (refused.matchup) error(i18n.t('app.import-matchup-shots'))
  else if (refused.roster) error(i18n.t('app.import-roster-shots'))
  else if (Object.keys(refused).length) error(i18n.t('app.roster-import-match-shots'))
  else if (added === 0 && skipped === 0 && !closed) error(i18n.t('app.no-valid-images'))
}

usePasteImages(
  () => show,
  (files) => void handleAdd(files),
)

const { armed, confirm } = useArmedConfirm()
const handleForgetLearned = (): void => {
  if (confirm('forget')) list.forgetLearned()
}
</script>

<template>
  <BaseModal :show :label="title" top-anchor @close="emit('close')">
    <div class="import" :style="{ '--import-columns': `repeat(${columns}, minmax(0, 1fr))` }">
      <header class="import-head">
        <h1>{{ title }}</h1>
        <div class="meta">
          <ImportReferenceNote :status="referenceStatus" @retry="list.ensureReferences()" />
        </div>
        <ImportScreenThumb :screen />
        <p class="note intro">
          <template v-for="(part, i) in tipParts" :key="i">
            <strong v-if="i % 2">{{ part }}</strong>
            <template v-else>{{ part }}</template>
          </template>
        </p>
      </header>

      <section class="drop-section">
        <ImageDropZone dark :compact="shots.length > 0" @add="handleAdd" />
        <ImportProgress v-if="progress" v-bind="progress" />
        <div v-if="shots.length" class="shot-list">
          <ImportShotCard
            v-for="shot in shots"
            :key="shot.id"
            :name="shot.name"
            :thumb="shot.thumb"
            :full="shot.marked ?? undefined"
            :failed="shot.status === 'failed'"
            :status="status(shot)"
            @remove="list.removeShot(shot.id)"
          />
        </div>
      </section>

      <section v-if="found !== null" class="review-section">
        <div class="section-head">
          <span class="section-title">{{ i18n.t('app.import-review') }}</span>
          <span class="section-sub">
            {{ found }}
            <template v-if="toCheck">
              · {{ i18n.t('app.import-to-review', { count: toCheck }) }}
            </template>
          </span>
        </div>
        <slot name="review" />
        <ImportLearnedReset
          v-if="learnedCount > 0"
          :armed="armed === 'forget'"
          @reset="handleForgetLearned"
        />
      </section>

      <div class="footer">
        <slot name="footer" />
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.import .footer {
  align-items: flex-end;
}
</style>
