<script setup lang="ts">
/* The filter of a list that holds no heroes: the hero lists' mechanics menu alone. */

import CharacterFilterStrip from './CharacterFilterStrip.vue'
import type { MechanicPick, Tagged } from '@/lib/mechanics'

defineProps<{ listed: readonly Tagged[] }>()
const model = defineModel<MechanicPick | null>({ required: true })
</script>

<template>
  <CharacterFilterStrip
    v-model:mechanic-filter="model"
    :characters="listed"
    :mechanic-pool="listed"
    mixed
    search
  />
</template>
