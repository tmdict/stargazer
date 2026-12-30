<script setup lang="ts">
/* The one set of inspect modals (useInspect), mounted at the app root. Only
   the current target's kind is mounted, so nothing renders until the first
   inspect. */

import { watch } from 'vue'
import { useRoute } from 'vue-router'

import ArtifactModal from './ArtifactModal.vue'
import CharmModal from './CharmModal.vue'
import CharmTypeModal from './CharmTypeModal.vue'
import PhantimalModal from './PhantimalModal.vue'
import SkillModal from './SkillModal.vue'
import { useInspect } from '@/composables/useInspect'
import { defineLazyComponent } from '@/utils/lazyComponent'

// Each is fetched with the Honor Duel data it reads, on its first inspect.
const HonorDuelModal = defineLazyComponent(() => import('./HonorDuelModal.vue'))
const CreatureModal = defineLazyComponent(() => import('./CreatureModal.vue'))

const { target, open, close } = useInspect()

// Living at the root, the modal outlives the page that opened it, so any
// navigation (a link inside it, browser Back) closes it, as the search
// overlay does.
const route = useRoute()
watch(
  () => route.fullPath,
  () => {
    if (open.value) close()
  },
)
</script>

<template>
  <SkillModal
    v-if="target?.kind === 'hero'"
    :show="open"
    :skill-name="target.slug"
    :initial-chips="target.chips"
    :linked="target.linked"
    @close="close"
  />
  <PhantimalModal
    v-else-if="target?.kind === 'phantimal'"
    :show="open"
    :phantimal="target.phantimal"
    :initial-chips="target.chips"
    @close="close"
  />
  <CreatureModal
    v-else-if="target?.kind === 'creature'"
    :show="open"
    :creature="target.creature"
    :initial-chips="target.chips"
    @close="close"
  />
  <ArtifactModal
    v-else-if="target?.kind === 'artifact'"
    :show="open"
    :artifact="target.artifact"
    :initial-chips="target.chips"
    @close="close"
  />
  <HonorDuelModal
    v-else-if="target?.kind === 'honorDuel'"
    :show="open"
    :item="target.item"
    :initial-chips="target.chips"
    @close="close"
  />
  <CharmModal
    v-else-if="target?.kind === 'charm'"
    :show="open"
    :charm="target.charm"
    @close="close"
  />
  <CharmTypeModal
    v-else-if="target?.kind === 'charm-type'"
    :show="open"
    :type="target.type"
    @close="close"
  />
</template>
