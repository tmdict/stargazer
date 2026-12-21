<script setup lang="ts">
/* A hero's levels above Supreme+ and six stars as segments under its portrait:
   a level below them fills none, and the label names it. */
import { computed } from 'vue'

import { LEVEL_RANGE, levelsName, type UpgradeKind } from '@/lib/characters/upgradeLevels'
import { pillFill } from '@/lib/characters/upgradeStats'
import { useI18nStore } from '@/stores/i18n'

const {
  paragon,
  refinement,
  reserved = false,
} = defineProps<{
  paragon: number
  refinement: number
  reserved?: boolean
}>()

const i18n = useI18nStore()
const tracks = computed((): { kind: UpgradeKind; level: number }[] => [
  { kind: 'paragon', level: paragon },
  { kind: 'refinement', level: refinement },
])
</script>

<template>
  <span
    class="upgrade-bars"
    :class="{ empty: reserved || (paragon === 0 && refinement === 0) }"
    role="img"
    :aria-label="levelsName({ paragon, refinement }, i18n.t)"
    :aria-hidden="reserved || undefined"
  >
    <span
      v-for="track in tracks"
      :key="track.kind"
      class="track"
      :style="{ '--upgrade-fill': pillFill(track.kind, track.level) }"
    >
      <span
        v-for="step in LEVEL_RANGE[track.kind].max"
        :key="step"
        class="segment"
        :class="{ filled: step <= track.level }"
      />
    </span>
  </span>
</template>

<style scoped>
.upgrade-bars {
  display: grid;
  gap: 2px;
  width: 35px;
  margin-top: 3px;
}

.track {
  display: flex;
  gap: 2px;
  height: 3px;
}

.segment {
  flex: 1;
  border-radius: 1px;
  background: rgba(255, 255, 255, 0.17);
}

.filled {
  background: var(--upgrade-fill);
}

.empty {
  display: none;
}
</style>
