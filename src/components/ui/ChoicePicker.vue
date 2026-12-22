<script setup lang="ts" generic="T extends Segment">
/* One choice among several: a row of segments, or in a phone's control rows
   (PageControls) a menu showing the choice after its `lead`. The default slot
   replaces an option's label in both. */

import { computed, nextTick } from 'vue'

import DropdownRow from './DropdownRow.vue'
import DropdownSelect from './DropdownSelect.vue'
import SegmentedPicker, { type Segment } from './SegmentedPicker.vue'
import { useControlPlace } from '@/composables/usePageControls'

const { segments, label, lead } = defineProps<{
  segments: readonly T[]
  // Names the choice, and stands in the menu's button while none is picked.
  label: string
  lead?: string
  small?: boolean
}>()

const emit = defineEmits<{ select: [key: T['key']] }>()

defineSlots<{ default?(props: { segment: T }): unknown }>()

const place = useControlPlace()

const shown = computed(() => {
  const picked = segments.find((segment) => segment.selected)
  return picked ? [lead, picked.label].filter(Boolean).join(' ') : label
})

// A pick that only armed a two-step confirm keeps the list open for the second.
const pick = async (key: T['key'], close: () => void): Promise<void> => {
  emit('select', key)
  await nextTick()
  if (!segments.find((segment) => segment.key === key)?.armed) close()
}
</script>

<template>
  <DropdownSelect v-if="place" floating :label="shown" :title="label">
    <template #default="{ close }">
      <DropdownRow
        v-for="segment in segments"
        :key="segment.key"
        :label="segment.label"
        :selected="segment.selected"
        :armed="segment.armed"
        @click="pick(segment.key, close)"
      >
        <slot :segment>{{ segment.label }}</slot>
      </DropdownRow>
    </template>
  </DropdownSelect>
  <SegmentedPicker
    v-else
    :segments
    :small
    :lead
    :aria-label="label"
    v-slot="{ segment }"
    @select="emit('select', $event)"
  >
    <slot :segment>{{ segment.label }}</slot>
  </SegmentedPicker>
</template>
