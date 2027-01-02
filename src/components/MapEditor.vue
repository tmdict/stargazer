<script setup lang="ts">
import { computed } from 'vue'

import ArenaPreviewGrid from '@/components/grid/ArenaPreviewGrid.vue'
import BuffTileMarks from '@/components/grid/BuffTileMarks.vue'
import TileSwatch from '@/components/grid/TileSwatch.vue'
import HelpLink from '@/components/ui/HelpLink.vue'
import IconFill from '@/components/ui/IconFill.vue'
import ToggleChip from '@/components/ui/ToggleChip.vue'
import type { Point } from '@/lib/layout'
import { BUFF_IDS } from '@/lib/mapModeLists'
import { State } from '@/lib/types/state'
import { useI18nStore } from '@/stores/i18n'
import { useMapEditorStore, type MapBrush } from '@/stores/mapEditor'

const i18n = useI18nStore()
const editor = useMapEditorStore()

// Gates the grid's paint mode; HomeView binds this via v-model.
const editorEnabled = defineModel<boolean>('enabled', { default: false })

const emit = defineEmits<{ arenaSelected: [mapKey: string] }>()

const SWATCH_CORNERS = [
  { x: 30, y: 7 },
  { x: 46, y: 15 },
  { x: 46, y: 37 },
  { x: 30, y: 45 },
  { x: 14, y: 37 },
  { x: 14, y: 15 },
]
const SWATCH_POINTS = SWATCH_CORNERS.map(({ x, y }) => `${x},${y}`).join(' ')

interface BrushOption {
  key: string
  brush: MapBrush
  state: State
  marks: { hexId: number; buffs: string[]; corners: Point[] }[]
  labelKey: string
}

const tile = (state: State, labelKey: string): BrushOption => ({
  key: `state-${state}`,
  brush: { state },
  state,
  marks: [],
  labelKey,
})

// A buff brush is drawn on an ally tile: a buff sits only on a tile a hero
// can stand on.
const buff = (id: string | null, labelKey: string): BrushOption => ({
  key: `buff-${id}`,
  brush: { buff: id },
  state: State.AVAILABLE_ALLY,
  marks: id === null ? [] : [{ hexId: 0, buffs: [id], corners: SWATCH_CORNERS }],
  labelKey,
})

const brushOptions: BrushOption[] = [
  tile(State.DEFAULT, 'app.empty'),
  tile(State.AVAILABLE_ALLY, 'app.ally-tile'),
  tile(State.AVAILABLE_ENEMY, 'app.enemy-tile'),
  tile(State.BLOCKED, 'app.blocked'),
  tile(State.BLOCKED_BREAKABLE, 'app.breakable'),
  ...BUFF_IDS.map((id) => buff(id, `app.${id}`)),
  buff(null, 'app.no-buff'),
]

const isPicked = ({ brush }: BrushOption): boolean => {
  const picked = editor.brush
  return 'state' in brush
    ? 'state' in picked && picked.state === brush.state
    : 'buff' in picked && picked.buff === brush.buff
}

// Fill paints every tile, which only a tile type can cover.
const fillState = computed(() => ('state' in editor.brush ? editor.brush.state : null))
</script>

<template>
  <div class="map-editor">
    <section class="map-section">
      <h3 class="section-title">
        <span class="section-title-text">
          {{ i18n.t('app.editor') }}
          <HelpLink class="section-title-help" section="maps" />
        </span>
      </h3>

      <ToggleChip
        v-model="editorEnabled"
        standalone
        class="editor-toggle"
        :label="i18n.t('app.edit-tiles')"
      />

      <p v-if="editorEnabled" class="editor-description">{{ i18n.t('app.editor-tip') }}</p>

      <div class="state-options">
        <button
          v-for="option in brushOptions"
          :key="option.key"
          class="state-button"
          :class="{ active: isPicked(option) }"
          :disabled="!editorEnabled"
          :aria-pressed="isPicked(option)"
          @click="editor.brush = option.brush"
        >
          <div class="hex-preview">
            <svg width="60" height="60" viewBox="0 0 60 60">
              <TileSwatch :state="option.state" :points="SWATCH_POINTS" />
              <BuffTileMarks :tiles="option.marks" :hex-size="19" />
            </svg>
          </div>
          <span class="state-label">{{ i18n.t(option.labelKey) }}</span>
        </button>
      </div>

      <div class="map-editor-actions">
        <button
          class="fill-button"
          :disabled="!editorEnabled || fillState === null"
          @click="fillState !== null && editor.resetAllHexesToState(fillState)"
        >
          <IconFill :size="14" /> {{ i18n.t('app.fill') }}
        </button>
        <button class="clear-button" :disabled="!editorEnabled" @click="editor.resetToCurrentMap()">
          {{ i18n.t('app.clear') }}
        </button>
      </div>
    </section>

    <section class="map-section">
      <h3 class="section-title">{{ i18n.t('app.preset') }}</h3>
      <ArenaPreviewGrid fill @arena-selected="emit('arenaSelected', $event)" />
    </section>
  </div>
</template>

<style scoped>
.map-editor {
  padding: var(--panel-inset);
  gap: var(--spacing-lg);
}

.map-section {
  container-type: inline-size;
}

.map-section + .map-section {
  margin-top: 3rem;
}

.section-title {
  margin: 0 0 var(--spacing-md);
  text-align: center;
  font-size: 0.95rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-secondary);
}

.map-section + .map-section .section-title {
  margin-bottom: 1.25rem;
}

.section-title-text {
  position: relative;
}

.section-title-help {
  position: absolute;
  left: calc(100% + 6px);
  top: 50%;
  transform: translateY(-50%);
}

.editor-toggle {
  width: fit-content;
  margin: 0 auto 1rem;
}

.editor-description {
  margin-bottom: 1rem;
  text-align: center;
  color: var(--color-text-secondary);
  letter-spacing: 0.02em;
}

/* Five to a row, or all nine where each gets at least 104px. Any number between
   would leave a last row of one to three. */
.state-options {
  --brush-gap: 0.5rem;
  --row: 5;

  display: flex;
  flex-wrap: wrap;
  gap: var(--brush-gap);
  justify-content: center;
  max-width: calc(var(--row) * (120px + var(--brush-gap)) - var(--brush-gap));
  margin: 0 auto 1.5rem;
}

@container (min-width: 1000px) {
  .state-options {
    --row: 9;
  }
}

.state-button {
  flex: 0 0 calc((100% - (var(--row) - 1) * var(--brush-gap)) / var(--row));
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0.875rem 0.375rem;
  background: color-mix(in srgb, var(--color-contrast) 6%, transparent);
  border: 1.5px solid color-mix(in srgb, var(--color-contrast) 10%, transparent);
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.state-button:not(:disabled):hover {
  background: color-mix(in srgb, var(--color-contrast) 10%, transparent);
  border-color: color-mix(in srgb, var(--color-contrast) 20%, transparent);
  transform: translateY(-1px);
}

.state-button:disabled,
.fill-button:disabled,
.clear-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.state-button.active {
  border-color: var(--card-picked);
  background: color-mix(in srgb, var(--card-picked) 15%, transparent);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--card-picked) 30%, transparent);
}

.hex-preview {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.state-label {
  font-weight: 600;
  color: var(--color-text-primary);
  font-size: 0.9rem;
  text-align: center;
  line-height: 1.2;
  letter-spacing: 0.02em;
}

.map-editor-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.fill-button,
.clear-button {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  cursor: pointer;
  font-size: var(--control-font-size);
  font-weight: var(--control-font-weight);
  user-select: none;
  border: 2px solid;
  border-radius: var(--radius-medium);
  padding: var(--spacing-xs) var(--spacing-md);
  transition: all var(--transition-fast);
  min-height: 36px;
  flex-shrink: 0;
  white-space: nowrap;
  color: white;
}

.fill-button {
  background: var(--color-primary);
  border-color: var(--color-primary);
}

.fill-button:not(:disabled):hover {
  background: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.clear-button {
  background: var(--color-danger);
  border-color: var(--color-danger);
}

.clear-button:not(:disabled):hover {
  background: var(--color-danger-hover);
  border-color: var(--color-danger-hover);
}

@media (max-width: 768px) {
  .state-options {
    --brush-gap: 0.35rem;

    max-width: none;
    margin-bottom: 1rem;
  }

  .state-button {
    gap: 0.25rem;
    padding: 0.5rem;
  }

  .hex-preview svg {
    width: 40px;
    height: 40px;
  }

  .state-label {
    font-size: 0.75rem;
  }
}
</style>
