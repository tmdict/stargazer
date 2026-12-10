<script setup lang="ts">
import { computed, useSlots } from 'vue'

import { SLOT_ORDER, type SlotKey } from '@/lib/types/skill'

// Root of a per-hero snippet file, whose named slots are the hero's skill
// slots. The skill reader renders the file once under each skill section and
// names that section's slot in `only`, which reaches this root as a
// fallthrough attribute of the file. Without it every slot renders, in skill
// order.

defineProps<{ only?: SlotKey }>()

const slots = useSlots()

const ordered = computed(() => SLOT_ORDER.filter((key) => key in slots))
</script>

<template>
  <slot v-if="only" :name="only" />
  <template v-else>
    <slot v-for="key in ordered" :key :name="key" />
  </template>
</template>
