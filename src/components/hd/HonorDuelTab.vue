<script setup lang="ts">
/* The Honor Duel tab's pane: the mode's lists for its board, one on show at a
   time, under the board's map buttons. The tab strip offers the lists as the
   tab's secondary tabs, so the host holds which one is open. A tab strip keeps
   every pane mounted, so a list and its data are fetched only once the tab is
   first opened. */

import { ref, watch } from 'vue'

import DuelMapButtons from './DuelMapButtons.vue'
import HonorDuelHeroes from './HonorDuelHeroes.vue'
import PageControls from '@/components/ui/PageControls.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import { useSelectionState } from '@/composables/useSelectionState'
import type { DuelList } from '@/utils/duelLists'
import { defineLazyComponent } from '@/utils/lazyComponent'

const { active } = defineProps<{ active: boolean }>()

const list = defineModel<DuelList>('list', { required: true })

const HonorDuelSelection = defineLazyComponent(() => import('./HonorDuelSelection.vue'))

const opened = ref(active)
watch(
  () => active,
  (isActive) => {
    if (isActive) opened.value = true
  },
)

// A tapped tile of the board raises the sheet on this tab to take a unit.
const { targetTile } = useSelectionState()
watch(targetTile, (tile) => {
  if (tile?.ctx.kind === 'honorDuel') list.value = 'units'
})
</script>

<template>
  <div v-scroll-chain class="duel-pane panel-min-height panel-fill">
    <template v-if="opened">
      <PageControls>
        <div class="picker-strip-row wide-controls">
          <PageControlsItem place="top" grow><DuelMapButtons /></PageControlsItem>
        </div>
      </PageControls>
      <!-- Kept mounted, so its filters outlast a look at another list. -->
      <HonorDuelHeroes v-show="list === 'units'" />
      <HonorDuelSelection v-if="list !== 'units'" :kind="list" />
    </template>
  </div>
</template>

<style scoped>
.duel-pane {
  display: flex;
  flex-direction: column;
  gap: var(--picker-row-gap);
}
</style>
