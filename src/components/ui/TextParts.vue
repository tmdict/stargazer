<script setup lang="ts">
/* A line in parts: a link where a part names a page, bold where it is marked. */

import type { TextPart } from '@/utils/interpolate'

defineProps<{ parts: readonly TextPart[] }>()
</script>

<template>
  <template v-for="(part, i) in parts" :key="i"
    ><RouterLink v-if="part.to" :to="part.to">{{ part.text }}</RouterLink
    ><strong v-else-if="part.marked">{{ part.text }}</strong
    ><template v-else>{{ part.text }}</template></template
  >
</template>
