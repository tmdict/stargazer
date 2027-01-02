<script setup lang="ts">
import { computed } from 'vue'

import BoardThumbnail from '@/components/grid/BoardThumbnail.vue'
import { getMapNames } from '@/lib/maps'
import { useGridStore } from '@/stores/grid'
import { useI18nStore } from '@/stores/i18n'
import { mapDisplayName } from '@/utils/nameFormatting'

const i18n = useI18nStore()
const gridStore = useGridStore()

defineProps<{
  // The map marked as chosen; the active board's when the owner names none.
  selected?: string
  // Pictures alone, for a dark surface: each board in the report's style and
  // fitted to its cell, with no card and no name. The names are the site's
  // own, and a player knows a map by its shape.
  bare?: boolean
  // For a list that has a page's width to itself: the cards stretch until their
  // rows reach both edges. Without it the host sets a picture's size, and how
  // many stand in a row on a narrow screen.
  fill?: boolean
}>()

const emit = defineEmits<{
  arenaSelected: [mapKey: string]
}>()

// The maps list's square framing: the board centered in a 170px viewBox.
const SIZE = 170
const HEX_SIZE = 10

const arenas = computed(() =>
  getMapNames().map(({ key, name }) => ({
    key,
    label: mapDisplayName(i18n.t, key, name),
  })),
)

const handleArenaClick = (mapKey: string) => {
  emit('arenaSelected', mapKey)
}
</script>

<template>
  <div class="arena-preset-grid" :class="{ bare }">
    <div class="arena-presets" :class="{ 'fill-grid': fill }">
      <button
        v-for="arena in arenas"
        :key="arena.key"
        class="arena-thumbnail"
        :class="{ active: (selected ?? gridStore.currentMap) === arena.key }"
        :aria-label="bare ? arena.label : undefined"
        :aria-pressed="(selected ?? gridStore.currentMap) === arena.key"
        @click="handleArenaClick(arena.key)"
      >
        <BoardThumbnail
          class="arena-svg"
          :map-key="arena.key"
          :hex-size="HEX_SIZE"
          :view-box-size="bare ? undefined : SIZE"
          :crisp="bare"
        />
        <span v-if="!bare" class="arena-name">{{ arena.label }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.arena-presets {
  gap: 0.5rem;
}

.arena-presets:not(.fill-grid) {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}

/* A card round a 170px picture, the smallest a map is easy to tell by. */
.arena-presets.fill-grid {
  --cell-min: 189px;
}

.arena-thumbnail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem;
  background: color-mix(in srgb, var(--color-contrast) 6%, transparent);
  border: 1.5px solid color-mix(in srgb, var(--color-contrast) 10%, transparent);
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.arena-thumbnail:hover {
  background: color-mix(in srgb, var(--color-contrast) 10%, transparent);
  border-color: color-mix(in srgb, var(--color-contrast) 20%, transparent);
  transform: translateY(-1px);
}

.arena-thumbnail.active {
  border-color: var(--card-picked);
  background: color-mix(in srgb, var(--card-picked) 8%, transparent);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--card-picked) 30%, transparent);
}

.arena-svg {
  width: var(--arena-thumbnail-size);
  height: var(--arena-thumbnail-size);
}

/* The picture grows by a fifth at most, and its card takes the rest. On a narrow
   screen it fills the card instead, two to a row. */
.fill-grid .arena-svg {
  width: 100%;
  max-width: 204px;
  height: auto;
}

.arena-name {
  font-weight: 600;
  color: var(--color-text-primary);
  font-size: 0.8rem;
  text-align: center;
  line-height: 1.2;
  letter-spacing: 0.02em;
}

.bare {
  --color-contrast: #fff;
}

.bare .arena-thumbnail {
  padding: 0.375rem;
}

.bare .arena-thumbnail:not(:hover, .active) {
  border-color: transparent;
  background: none;
}

@media (max-width: 768px) {
  .arena-presets.fill-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .arena-presets:not(.fill-grid) .arena-thumbnail {
    --columns: var(--arena-thumbnail-columns, 2);
    width: calc((100% - (var(--columns) - 1) * 0.5rem) / var(--columns));
  }

  .arena-presets .arena-svg {
    width: 100%;
    max-width: none;
    height: auto;
  }
}
</style>
