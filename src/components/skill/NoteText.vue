<script setup lang="ts">
import { computed } from 'vue'

import TextParts from '@/components/ui/TextParts.vue'
import { boldParts } from '@/utils/interpolate'

const { text } = defineProps<{ text: string }>()

const parts = computed(() => boldParts(text))
</script>

<template>
  <TextParts :parts />
</template>
