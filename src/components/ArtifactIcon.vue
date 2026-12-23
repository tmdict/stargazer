<script setup lang="ts">
import { ref } from 'vue'

import ArtifactImage from './ArtifactImage.vue'
import ArtifactTooltip from './ArtifactTooltip.vue'
import HoldRing from './ui/HoldRing.vue'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import { useInspect } from '@/composables/useInspect'
import { useLongPress } from '@/composables/useLongPress'
import type { ArtifactType } from '@/lib/types/artifact'
import { useI18nStore } from '@/stores/i18n'
import { clickOnKey } from '@/utils/keyboard'

const i18n = useI18nStore()

const { pressed = undefined } = defineProps<{
  artifact: ArtifactType
  // For an icon whose click places the artifact and takes it off again: whether
  // it is placed.
  pressed?: boolean
  dimmed?: boolean
  showSimpleTooltip?: boolean
  // Right-click or hold opens the artifact's details, as on the board (the
  // seasonal list).
  inspectable?: boolean
}>()

const emit = defineEmits<{
  artifactClick: [artifact: ArtifactType]
}>()

const { showTooltip, onMouseEnter, onMouseLeave } = useHoverTooltip()

const artifactElement = ref<HTMLElement>()

const { inspect } = useInspect()
const {
  pressing,
  start: startHold,
  onContextMenu,
} = useLongPress<ArtifactType>((artifact) => {
  showTooltip.value = false
  void inspect({ kind: 'artifact', artifact })
})
</script>

<template>
  <!-- The frame holds the hold ring outside the icon's clipped circle. -->
  <div class="icon-disc-frame">
    <div
      ref="artifactElement"
      class="artifact icon-disc"
      :class="{ 'greyed-out': dimmed, inspectable }"
      role="button"
      tabindex="0"
      :aria-pressed="pressed"
      @keydown="clickOnKey"
      @click="emit('artifactClick', artifact)"
      @pointerdown="inspectable && startHold($event, artifact)"
      @contextmenu="inspectable && onContextMenu($event, artifact)"
      @mouseenter="onMouseEnter"
      @mouseleave="onMouseLeave"
    >
      <ArtifactImage :artifact />
    </div>
    <HoldRing v-if="pressing" />

    <ArtifactTooltip
      v-if="showTooltip && artifactElement"
      :artifact
      :target-element="artifactElement"
      :variant="showSimpleTooltip ? 'simple' : 'detailed'"
      :hint="inspectable ? i18n.t('app.hold-for-details') : undefined"
    />
  </div>
</template>

<style scoped>
.artifact {
  width: 58px;
  height: 58px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  font-size: 1rem;
  font-weight: 600;
  text-align: center;
  color: var(--color-text-primary);
}

.artifact::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: var(--radius-round);
  background: #fff4;
}

@media (max-width: 480px) {
  .artifact {
    width: var(--hero-icon-size);
    height: var(--hero-icon-size);
  }
}
</style>
