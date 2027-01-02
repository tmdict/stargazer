<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import CharacterTooltip from './CharacterTooltip.vue'
import PortraitImage from './PortraitImage.vue'
import HoldRing from './ui/HoldRing.vue'
import { useDragDrop } from '@/composables/useDragDrop'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import { useInfoTip } from '@/composables/useInfoTip'
import { heroInspectTarget, useInspect } from '@/composables/useInspect'
import { useLongPress } from '@/composables/useLongPress'
import { totalEnergy } from '@/lib/mechanics'
import type { CharacterType } from '@/lib/types/character'
import type { InspectTarget } from '@/lib/types/inspect'
import type { TagPick } from '@/lib/types/skill'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { clickOnKey } from '@/utils/keyboard'
import { characterDisplayName } from '@/utils/nameFormatting'
import { heroBackdrop } from '@/utils/tierBackdrop'

const props = withDefaults(
  defineProps<{
    character: CharacterType
    // Sits in a link, which takes the focus and the keys. Anywhere else the icon
    // is the button.
    inLink?: boolean
    // For an icon whose click puts the hero somewhere and takes it off again:
    // whether it is there.
    pressed?: boolean
    // For an icon whose click opens and closes something: whether it is open.
    expanded?: boolean
    isDraggable?: boolean
    // Greyed out: placed on the board in the picker, not owned in the Rosters tab.
    dimmed?: boolean
    isSelected?: boolean
    showSimpleTooltip?: boolean
    // No hover detail card, where a click already acts or opens the hero's page
    // (the Rosters tab, the Skills hero list).
    hideTooltip?: boolean
    // Right-click or hold opens the hero's skills, as on the board. Off where it
    // would fight the host: the Skills hero list's icons are links, and the
    // empty-tile popup closes when the pointer leaves it.
    inspectable?: boolean
    // Tag chips the skills open on (the Mechanics guide's picks). Unset opens
    // the full text.
    inspectChips?: readonly TagPick[]
    showEnergy?: boolean
    // The Rosters tab while selecting: an empty tick circle, filled and with the
    // ring in the selection colour once the hero is ticked.
    tickable?: boolean
    ticked?: boolean
    // A mouse resting on the icon shows the hero's outfit.
    showOutfit?: boolean
    // Greyed and never picked: hovering, a click or a tap shows this line under
    // the hero's name instead.
    lockedNote?: string
    // The name that describes the portrait, and stands in for a missing one, in
    // place of the site-language name, and the language it is written in: a link
    // holding only the portrait is read out and indexed by it.
    alt?: string
    altLang?: string
    // Takes the place of the hero's own rarity fill, in the icon and in the
    // picture a drag of it carries.
    backdrop?: string
  }>(),
  { pressed: undefined, expanded: undefined },
)

const emit = defineEmits<{
  characterClick: [character: CharacterType, event: MouseEvent]
}>()

const gameDataStore = useGameDataStore()
const i18n = useI18nStore()
const { startDrag, endDrag } = useDragDrop()
const characterElement = ref<HTMLElement>()

const { showTooltip, onMouseEnter, onMouseLeave } = useHoverTooltip()
// A locked hero's note is info alone, so a tap shows it too.
const {
  anchor: noteAnchor,
  hoverOpen: openNote,
  hoverClose: closeNote,
  toggle: toggleNote,
} = useInfoTip()

const handleClick = (event: MouseEvent) => {
  if (!props.lockedNote) emit('characterClick', props.character, event)
  // Kept open when hovering opened it: the click is a pick attempt, not a dismissal.
  else if (characterElement.value && noteAnchor.value !== characterElement.value)
    toggleNote(characterElement.value)
}

const tooltipShown = computed(() =>
  props.lockedNote ? !!noteAnchor.value : showTooltip.value && !props.hideTooltip,
)
const handleMouseEnter = (event: MouseEvent) =>
  props.lockedNote ? openNote(event) : onMouseEnter(event)
const handleMouseLeave = () => {
  onMouseLeave()
  closeNote()
}

const portraitUrl = computed(() => gameDataStore.getCharacterImage(props.character.name))
const displayName = computed(() => characterDisplayName(i18n.t, props.character))

// The outfit takes the portrait's place only while hovered, so each one
// downloads on its first hover, and the browser keeps the portrait up until it
// has loaded. Touch is left out: a tap would leave the outfit up until the next
// tap elsewhere.
const outfitUrl = computed(() =>
  props.showOutfit ? gameDataStore.getOutfitImage(props.character.name) : '',
)
const hovered = ref(false)
const outfitFailed = ref(false)
watch(outfitUrl, () => (outfitFailed.value = false))
const showingOutfit = computed(() => hovered.value && !!outfitUrl.value && !outfitFailed.value)
const onPointerEnter = (event: PointerEvent) => (hovered.value = event.pointerType === 'mouse')
const onImageError = () => {
  if (showingOutfit.value) outfitFailed.value = true
}

const energyIcon = computed(() => gameDataStore.getIcon('initial-energy'))

const inspectTarget = computed(() =>
  props.inspectable ? heroInspectTarget(props.character, props.inspectChips) : null,
)
const { inspect } = useInspect()
const {
  pressing,
  start: startHold,
  onContextMenu,
} = useLongPress<InspectTarget>((target) => {
  showTooltip.value = false
  void inspect(target)
})

const handleContextMenu = (event: MouseEvent) => {
  if (inspectTarget.value) onContextMenu(event, inspectTarget.value)
}

const handleDragStart = (event: DragEvent) => {
  if (!props.isDraggable) return
  showTooltip.value = false
  startDrag(
    event,
    { characterId: props.character.id, hero: props.character },
    portraitUrl.value,
    props.backdrop,
  )
}

const handleDragEnd = (event: DragEvent) => {
  if (!props.isDraggable) return
  endDrag(event)
}
</script>

<template>
  <div class="character-wrapper">
    <!-- The frame holds the hold ring outside the portrait's clipped circle. -->
    <div class="portrait-frame">
      <div
        ref="characterElement"
        class="character-display"
        :class="{
          draggable: isDraggable,
          dimmed,
          'greyed-out': dimmed || lockedNote,
          locked: lockedNote,
          selected: isSelected,
          ticked: tickable && ticked,
          inspectable: inspectTarget,
        }"
        :style="{ background: backdrop ?? heroBackdrop(character.level) }"
        :draggable="isDraggable"
        :role="inLink ? undefined : 'button'"
        :tabindex="inLink ? undefined : 0"
        :aria-pressed="inLink ? undefined : pressed"
        :aria-expanded="inLink ? undefined : expanded"
        :aria-disabled="lockedNote ? true : undefined"
        @keydown="inLink || clickOnKey($event)"
        @dragstart="handleDragStart"
        @dragend="handleDragEnd"
        @click="handleClick"
        @pointerdown="inspectTarget && startHold($event, inspectTarget)"
        @contextmenu="handleContextMenu"
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave"
        @pointerenter="onPointerEnter"
        @pointerleave="hovered = false"
      >
        <!-- The image drags only where the tile does: elsewhere a native image
             drag would start inside the hold's move tolerance and abandon it. -->
        <PortraitImage
          :src="showingOutfit ? outfitUrl : portraitUrl"
          :name="alt ?? displayName"
          loading="lazy"
          decoding="async"
          :lang="altLang"
          class="portrait"
          :draggable="isDraggable"
          @error="onImageError"
        />
      </div>
      <HoldRing v-if="pressing" />
      <span v-if="tickable" class="tick" :class="{ on: ticked }" aria-hidden="true">
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M2.5 6.3l2.3 2.3 4.7-5" />
        </svg>
      </span>
    </div>
    <div v-if="$slots.badge" class="portrait-badge">
      <slot name="badge" />
    </div>

    <div v-if="showEnergy" class="character-energy" :class="{ dimmed }">
      <img :src="energyIcon" :alt="i18n.t('game.energy')" class="energy-icon" />
      <span class="energy-value">{{ totalEnergy(character) }}</span>
    </div>

    <CharacterTooltip
      v-if="tooltipShown && characterElement"
      :character
      :target-element="characterElement"
      :variant="showSimpleTooltip || lockedNote ? 'simple' : 'detailed'"
      :hint="inspectTarget ? i18n.t('app.hold-for-skills') : undefined"
      :note="lockedNote"
    />
  </div>
</template>

<style scoped>
.character-wrapper {
  font-size: 1rem;
  font-weight: 600;
  text-align: center;
  margin-top: 0.25rem;
  color: var(--color-text-primary);
}

.portrait-frame {
  position: relative;
  /* A list whose cells stretch says in --hero-icon-width how much of its cell an
     icon takes. --hero-icon-size itself stays a length, which the list's columns
     are counted from. */
  width: var(--hero-icon-width, var(--hero-icon-size));
  margin: 0 auto;
}

.character-display {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  box-shadow: 0 0 0 5px var(--hero-icon-ring);
}

.character-display::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: #fff4;
}

.portrait {
  z-index: 1;
}

img.portrait {
  width: calc(100% + 10px);
  aspect-ratio: 1;
  object-fit: cover;
}

span.portrait {
  position: relative;
  max-width: 100%;
  padding: 6px;
  font-size: 0.8rem;
}

.character-display {
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.character-display:hover {
  transform: scale(1.05);
}

.draggable {
  cursor: grab;
}

.character-display.locked {
  cursor: not-allowed;
}

.draggable:active {
  cursor: grabbing;
}

.character-display.selected,
.character-display.ticked {
  box-shadow: 0 0 0 var(--picked-ring-width) var(--color-primary);
}

.tick {
  position: absolute;
  top: -5px;
  right: -5px;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.96);
  box-shadow:
    inset 0 0 0 1.5px rgba(0, 0, 0, 0.3),
    0 1px 3px rgba(0, 0, 0, 0.18);
  color: #fff;
  pointer-events: none;
  transition:
    background var(--transition-fast),
    box-shadow var(--transition-fast);
}

.tick svg {
  width: 12px;
  height: 12px;
  opacity: 0;
  transform: scale(0.3);
  transition:
    transform 0.22s cubic-bezier(0.3, 1.8, 0.5, 1),
    opacity 0.12s;
}

.tick.on {
  background: var(--color-primary);
  box-shadow:
    0 0 0 2px var(--hero-icon-ring),
    0 1px 4px rgba(0, 0, 0, 0.25);
}

.tick.on svg {
  opacity: 1;
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .tick svg {
    transition: none;
  }
}

.portrait-badge {
  position: relative;
  z-index: 3;
  display: flex;
  justify-content: center;
  margin-top: -2px;
}

/* Energy Display */
.character-energy {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  margin-top: 0.25rem;
  padding-right: 0.8rem;
  font-size: 0.875rem;
}

.character-energy .energy-icon {
  width: 16px;
  height: 16px;
}

.character-energy .energy-value {
  font-weight: 600;
}

@media (max-width: 768px) {
  .character-wrapper {
    font-size: 0.9rem;
  }
}

@media (max-width: 480px) {
  .character-wrapper {
    font-size: 0.85rem;
    margin-top: 0.125rem;
  }

  .character-display {
    box-shadow: 0 0 0 3px var(--hero-icon-ring);
  }

  .character-display.ticked {
    box-shadow: 0 0 0 3px var(--color-primary);
  }

  .tick {
    top: -4px;
    right: -4px;
    width: 20px;
    height: 20px;
  }
}
</style>
