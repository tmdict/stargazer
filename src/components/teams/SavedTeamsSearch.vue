<script setup lang="ts">
/* The Saved Teams tab's search field: hero, artifact and text pills plus free
   text in one box. Enter keeps the typed text as a pill and clears the box for
   the next term. Text that matches a hero or artifact name lists the matching
   ones under the box, below the text itself: the text is lit first, so Enter
   still keeps it, and an arrow key or a click takes a hero or an artifact
   instead.
   Backspace on empty text drops the last pill; the X clears pills and text
   together. In a phone's control rows (PageControls), which would cut the list
   off, it floats over the page. Matching lives in useSavedTeamSearch; this
   component is the field and its combobox keyboard handling. */

import { computed, ref, useId, watch } from 'vue'

import ArtifactImage from '@/components/ArtifactImage.vue'
import IconClose from '@/components/ui/IconClose.vue'
import IconSearch from '@/components/ui/IconSearch.vue'
import { useFloatingPanel } from '@/composables/useFloatingPanel'
import { useControlPlace } from '@/composables/usePageControls'
import type { SearchPick } from '@/composables/useSavedTeamSearch'
import { useThemeRegion } from '@/composables/useThemeRegion'
import type { ArtifactType } from '@/lib/types/artifact'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { isComposing } from '@/utils/keyboard'

const { picks, suggestions } = defineProps<{
  picks: readonly SearchPick[]
  suggestions: readonly SearchPick[]
}>()

const emit = defineEmits<{
  addPick: [pick: SearchPick]
  removePick: [pick: SearchPick]
  clear: []
}>()

const query = defineModel<string>({ required: true })

const gameData = useGameDataStore()
const i18n = useI18nStore()
const listId = useId()

const rootRef = ref<HTMLElement>()
const listRef = ref<HTMLElement>()
const inputEl = ref<HTMLInputElement>()
const focused = ref(false)
// Escape closes the list without touching the text; the next edit reopens it.
const dismissed = ref(false)
watch(query, () => {
  dismissed.value = false
})
const open = computed(() => focused.value && !dismissed.value && suggestions.length > 0)

const place = useControlPlace()
const floating = computed(() => place.value !== null)
const floatingStyle = useFloatingPanel(rootRef, listRef, () => open.value && floating.value)
const region = useThemeRegion(rootRef)

const typed = computed((): SearchPick | undefined => {
  const text = query.value.trim()
  return text ? { kind: 'text', slug: text, label: text } : undefined
})
const options = computed(() => (typed.value ? [typed.value, ...suggestions] : []))

const selected = ref(0)
watch(
  () => suggestions,
  () => {
    selected.value = 0
  },
)

const clearable = computed(() => picks.length > 0 || query.value !== '')

const portrait = (pick: SearchPick): string =>
  pick.kind === 'hero' ? gameData.getCharacterImage(pick.slug) : ''

const artifactOf = (pick: SearchPick): ArtifactType | undefined =>
  pick.kind === 'artifact' ? gameData.artifacts.find((a) => a.name === pick.slug) : undefined

const REMOVE_LABELS: Record<SearchPick['kind'], string> = {
  hero: 'app.remove-hero',
  artifact: 'app.remove-artifact',
  text: 'app.remove-text',
}
const removeLabel = (pick: SearchPick): string => i18n.t(REMOVE_LABELS[pick.kind])

// Every press inside the box keeps the caret in the input (pills, their
// remove buttons, the options, the X), so the list never blinks shut on a
// click meant for it; the input itself keeps its native caret placement.
const onMousedown = (event: MouseEvent): void => {
  if (event.target !== inputEl.value) event.preventDefault()
}

const onKeydown = (event: KeyboardEvent): void => {
  if (isComposing(event)) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    if (!open.value) return
    event.preventDefault()
    const n = options.value.length
    selected.value = (selected.value + (event.key === 'ArrowDown' ? 1 : n - 1)) % n
  } else if (event.key === 'Enter') {
    const pick = open.value ? options.value[selected.value] : typed.value
    if (!pick) return
    event.preventDefault()
    emit('addPick', pick)
  } else if (event.key === 'Escape') {
    if (!open.value) return
    event.preventDefault()
    dismissed.value = true
  } else if (event.key === 'Backspace' && query.value === '') {
    const last = picks[picks.length - 1]
    if (last) emit('removePick', last)
  }
}
</script>

<template>
  <div ref="rootRef" class="search-box" @mousedown="onMousedown" @click="inputEl?.focus()">
    <div class="search-field">
      <span v-for="pick in picks" :key="`${pick.kind}:${pick.slug}`" class="pick-pill">
        <img v-if="portrait(pick)" :src="portrait(pick)" alt="" class="pill-portrait" />
        <span v-else-if="artifactOf(pick)" class="pill-portrait">
          <ArtifactImage :artifact="artifactOf(pick)!" decorative />
        </span>
        <IconSearch v-else-if="pick.kind === 'text'" :size="11" class="pill-glyph" />
        <span class="pill-label">{{ pick.label }}</span>
        <button
          type="button"
          class="pill-remove"
          :aria-label="`${removeLabel(pick)}: ${pick.label}`"
          :title="removeLabel(pick)"
          @click="emit('removePick', pick)"
        >
          <IconClose :size="10" />
        </button>
      </span>
      <input
        ref="inputEl"
        v-model="query"
        class="search-input"
        type="text"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="open"
        :aria-controls="open ? listId : undefined"
        :aria-activedescendant="open ? `${listId}-${selected}` : undefined"
        :placeholder="i18n.t('app.search-teams')"
        :aria-label="i18n.t('app.search-teams')"
        autocomplete="off"
        spellcheck="false"
        @focus="focused = true"
        @blur="focused = false"
        @keydown="onKeydown"
      />
    </div>
    <!-- Hidden rather than removed while empty, so the input's width holds. -->
    <button
      type="button"
      class="search-clear"
      :class="{ idle: !clearable }"
      :aria-label="i18n.t('app.clear')"
      :title="i18n.t('app.clear')"
      @click="emit('clear')"
    >
      <IconClose :size="12" />
    </button>
    <Teleport to="body" :disabled="!floating">
      <ul
        v-if="open"
        :id="listId"
        ref="listRef"
        class="pick-list"
        :class="{ floating }"
        :style="floatingStyle"
        v-bind="floating ? region() : undefined"
        role="listbox"
        :aria-label="i18n.t('app.heroes-and-artifacts')"
        @mousedown="onMousedown"
      >
        <li
          v-for="(pick, i) in options"
          :id="`${listId}-${i}`"
          :key="`${pick.kind}:${pick.slug}`"
          class="pick-option"
          :class="{ sel: i === selected }"
          role="option"
          :aria-selected="i === selected"
          @click="emit('addPick', pick)"
          @mousemove="selected = i"
        >
          <img v-if="portrait(pick)" :src="portrait(pick)" alt="" class="option-portrait" />
          <span v-else-if="artifactOf(pick)" class="option-portrait">
            <ArtifactImage :artifact="artifactOf(pick)!" decorative />
          </span>
          <span v-else-if="pick.kind === 'text'" class="option-portrait option-glyph">
            <IconSearch :size="14" />
          </span>
          <span class="option-label">{{ pick.label }}</span>
        </li>
      </ul>
    </Teleport>
  </div>
</template>

<style scoped>
.search-box {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 6px 3px 10px;
  border: 1.5px solid var(--color-border-primary);
  border-radius: 999px;
  background: var(--color-bg-raised);
  cursor: text;
}

.search-box:focus-within {
  border-color: var(--color-primary);
}

.search-field {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  flex: 1 1 auto;
  min-width: 0;
}

.search-input {
  flex: 1 1 60px;
  min-width: 60px;
  border: 0;
  background: none;
  padding: 1px 2px;
  font: inherit;
  font-size: max(0.8rem, var(--field-min-font-size));
  color: var(--color-text-primary);
}

.search-input:focus {
  outline: none;
}

.pick-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 1px 3px 1px 2px;
  border-radius: 999px;
  background: var(--color-primary-tint-soft);
  color: var(--color-primary);
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: default;
}

.pill-label,
.option-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pill-glyph {
  flex: none;
  margin: 0 0 0 5px;
}

.pill-portrait {
  display: block;
  overflow: hidden;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center 15%;
}

.pill-remove {
  display: inline-flex;
  padding: 2px;
  border: 0;
  border-radius: 50%;
  background: none;
  color: inherit;
  opacity: 0.7;
  cursor: pointer;
}

.pill-remove:hover {
  opacity: 1;
  background: var(--color-primary-tint);
}

.search-clear {
  flex: none;
  display: inline-flex;
  padding: 3px;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--color-text-secondary);
  cursor: pointer;
}

.search-clear.idle {
  visibility: hidden;
}

.search-clear:hover {
  color: var(--color-primary);
  background: var(--color-bg-tertiary);
}

.pick-list {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: var(--z-dropdown);
  margin: 0;
  padding: 4px;
  list-style: none;
  background: var(--color-bg-primary);
  border: 1.5px solid var(--color-border-primary);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-float);
}

.pick-list.floating {
  position: fixed;
  right: auto;
  box-sizing: border-box;
  max-width: calc(100vw - 2 * var(--spacing-sm));
  overflow-y: auto;
}

.pick-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: var(--radius-small);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-text-primary);
  cursor: pointer;
}

.pick-option.sel {
  background: var(--color-primary);
  color: #fff;
}

.option-portrait {
  display: block;
  overflow: hidden;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  object-fit: cover;
  object-position: center 15%;
  flex-shrink: 0;
}

.option-glyph {
  display: grid;
  place-items: center;
}

.option-label {
  white-space: nowrap;
}
</style>
