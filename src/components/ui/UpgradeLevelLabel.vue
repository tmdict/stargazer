<script setup lang="ts">
/* A level as the pill writes it: the crown or star and its number from
   Supreme+ and six stars up; below them a crystal with a + for a "+" tier, or
   a hollow star with its count; a dash where the tier has no EX weapon. */
import UpgradeIcon from '@/components/ui/UpgradeIcon.vue'
import UpgradeLevelMark from '@/components/ui/UpgradeLevelMark.vue'
import { starsOf, tierOf, type UpgradeKind } from '@/lib/characters/upgradeLevels'

// null: the tier has no EX weapon.
defineProps<{ kind: UpgradeKind; level: number | null }>()
</script>

<template>
  <span class="upgrade-level-label">
    <UpgradeLevelMark v-if="level === null" class="mark" mark="dash" />
    <template v-else-if="level < 0 && kind === 'paragon'">
      <UpgradeIcon :kind below :before-level="tierOf(level)?.plus" />
      <UpgradeLevelMark v-if="tierOf(level)?.plus" class="mark" mark="plus" />
    </template>
    <template v-else>
      <UpgradeIcon :kind :below="level < 0" before-level />
      <span>{{ level < 0 ? starsOf(level) : level }}</span>
    </template>
  </span>
</template>

<style scoped>
.upgrade-level-label {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 1em;
  font-family: var(--font-ui);
  line-height: 1;
}

.upgrade-level-label > span {
  text-box: trim-both cap alphabetic;
}

/* As tall as the crystal, so that the browser rounds both to the same pixel. */
.mark {
  flex: none;
  width: 0.6em;
  height: 0.84em;
}
</style>
