<script setup lang="ts">
/* The artifact picker a review opens under a side's artifact: every artifact
   the pickers offer, and Remove while the side has one. */

import ArtifactSelectionPalette from '@/components/ArtifactSelectionPalette.vue'
import SelectionPopup from '@/components/ui/SelectionPopup.vue'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'

defineProps<{
  // The button that opened the picker, which it opens under.
  toggle: HTMLElement
  removable: boolean
}>()

const emit = defineEmits<{ pick: [artifactId: number | null]; close: [] }>()

const gameData = useGameDataStore()
const i18n = useI18nStore()
</script>

<template>
  <Teleport to="body">
    <SelectionPopup
      :label="i18n.t('app.pick-artifact')"
      :toggle
      over-modal
      keep-on-leave
      @close="emit('close')"
    >
      <ArtifactSelectionPalette
        :artifacts="gameData.pickerArtifacts"
        @pick="emit('pick', $event.id)"
      />
      <button v-if="removable" type="button" class="picker-remove" @click="emit('pick', null)">
        {{ i18n.t('app.remove-artifact') }}
      </button>
    </SelectionPopup>
  </Teleport>
</template>
