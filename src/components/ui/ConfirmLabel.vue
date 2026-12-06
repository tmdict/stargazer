<script setup lang="ts">
/* The label of a two-step confirm button (useArmedConfirm): `label`, or the
   default slot for one that is not text, such as an icon. Armed, the label
   stays in the layout under "Confirm", so the button never shrinks and a quick
   second click lands on it rather than on the button beside it; a button
   narrower than "Confirm" grows, which keeps it under the pointer too. */

import { useI18nStore } from '@/stores/i18n'

defineProps<{ label?: string; armed: boolean }>()

defineSlots<{ default?(): unknown }>()

const i18n = useI18nStore()
</script>

<template>
  <span class="confirm-label">
    <span :class="{ hidden: armed }"
      ><slot>{{ label }}</slot></span
    >
    <span v-if="armed">{{ i18n.t('app.confirm') }}</span>
  </span>
</template>

<style scoped>
.confirm-label {
  display: inline-grid;
  place-items: center;
  text-decoration: inherit;
}

.confirm-label > span {
  grid-area: 1 / 1;
}

.confirm-label > .hidden {
  visibility: hidden;
}
</style>
