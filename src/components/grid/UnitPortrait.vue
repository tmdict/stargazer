<script setup lang="ts">
/* A unit's portrait on a board, on its disc and in its ring. The element around
   it sets its size and names its ring's width in `--character-border-width`. */

import { computed } from 'vue'

import PortraitImage from '@/components/PortraitImage.vue'
import { useUnitLabels } from '@/composables/useUnitLabels'
import { useUnitSprite } from '@/composables/useUnitSprite'
import { inPhantimalBand, phantimalOwnerId } from '@/lib/characters/phantimal'
import type { Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'

const { unitId, team, showSkin, name, picture, backdrop } = defineProps<{
  unitId: number
  team: Team | undefined
  showSkin: boolean
  // For a unit that has a name and a picture of its own instead of its hero's.
  name?: string
  picture?: string
  backdrop?: string
}>()

const gameData = useGameDataStore()
const i18n = useI18nStore()
const { unitName } = useUnitLabels()
const { dimensions, spriteImage } = useUnitSprite()

// A phantimal id with no data is retired seasonal content: the id stays in the
// team (removable/replaceable like any unit) and renders as a placeholder.
const retired = computed(
  () => inPhantimalBand(unitId) && !gameData.getPhantimalById(phantimalOwnerId(unitId)),
)

const image = computed(() => picture ?? spriteImage(unitId, team, showSkin))
</script>

<template>
  <!-- draggable=false keeps the element around it as the drag source. Images are
       draggable by default, and a swap can replace this node mid-drag (hero to
       phantimal flips the v-if branch). Dragend fired on a detached source never
       reaches the listeners, leaving the drag ghost stuck. -->
  <span
    v-if="retired"
    class="character-image phantimal retired-unit"
    :style="{ fontSize: `${dimensions.size * 0.4}px` }"
    :title="i18n.t('app.retired')"
  >
    ?
  </span>
  <PortraitImage
    v-else
    :src="image"
    :name="name ?? unitName(unitId)"
    class="character-image"
    :class="{ phantimal: inPhantimalBand(unitId) }"
    :style="{ fontSize: `${dimensions.size * 0.2}px`, backgroundImage: backdrop }"
    draggable="false"
  />
</template>

<style scoped>
.retired-unit {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 700;
  user-select: none;
}

/* The disc is a shadow on this box because image export rounds separate boxes to whole
   pixels independently, which pushes stacked circles off-centre. */
.character-image {
  --disc: var(--unit-disc);
  position: absolute;
  top: var(--character-border-width, 3px);
  left: var(--character-border-width, 3px);
  width: calc(100% - 2 * var(--character-border-width, 3px));
  height: calc(100% - 2 * var(--character-border-width, 3px));
  border-radius: 50%;
  object-fit: cover;
  border: var(--character-border-width, 3px) solid var(--unit-ring);
  background-color: var(--disc);
  box-shadow: 0 0 0 var(--character-border-width, 3px) var(--disc);
}

.character-image.phantimal {
  --disc: var(--unit-disc-phantimal);
}
</style>
