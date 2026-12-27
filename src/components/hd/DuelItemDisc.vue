<script setup lang="ts">
/* An Honor Duel item as a round picture: a piece of equipment on its tier's
   backdrop, the way a hero's portrait sits on its own (GuidePortrait), and an
   artifact on the plain one. */

import { computed } from 'vue'

import SkillItemDisc from '@/components/skill/SkillItemDisc.vue'
import type { HonorDuelItem } from '@/lib/types/honorDuel'
import { duelItemImage } from '@/utils/duelCatalog'
import { tierBackdrop } from '@/utils/tierBackdrop'

const { item } = defineProps<{ item: HonorDuelItem; size?: number }>()

const image = computed(() => duelItemImage(item))
const backdrop = computed(() =>
  item.kind === 'equipment' ? tierBackdrop(item.item.tier) : undefined,
)
</script>

<template>
  <SkillItemDisc :size :image :backdrop cutout />
</template>
