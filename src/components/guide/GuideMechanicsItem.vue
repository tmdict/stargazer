<script setup lang="ts">
/* A phantimal, an artifact or an Honor Duel item on the Mechanics guide. A
   click opens its details, as a hold does, and the skills that carry the picks
   show under the mouse. */

import { computed, ref } from 'vue'

import SkillItemDisc from '@/components/skill/SkillItemDisc.vue'
import HoldRing from '@/components/ui/HoldRing.vue'
import TooltipCard from '@/components/ui/TooltipCard.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import { useInspectOnClick } from '@/composables/useInspectOnClick'
import { pickKey, tagPicksOf, type MechanicPick } from '@/lib/mechanics'
import type { AppLocale } from '@/lib/types/i18n'
import { placeLabels, type MechanicItem } from '@/utils/mechanicItems'
import { loadSkillItems } from '@/utils/skillItems'
import { mechanicLabel } from '@/utils/skillLabels'

const { item, picks, lang } = defineProps<{
  item: MechanicItem
  // The picks it has, all of them.
  picks: readonly MechanicPick[]
  lang: AppLocale
}>()

const tile = ref<HTMLElement>()
const { showTooltip, onMouseEnter, onMouseLeave, open, pressing, onPointerDown, onContextMenu } =
  useInspectOnClick(() => item.popup)

// The popup needs the same text.
const onEnter = (): void => {
  onMouseEnter()
  if (showTooltip.value) loadSkillItems(item.kind, lang).catch(() => {})
}

const rows = computed(() =>
  tagPicksOf(picks)
    .map((pick) => ({
      label: mechanicLabel(pickKey(pick), lang),
      value: placeLabels(item, pick, lang),
    }))
    .filter(({ value }) => value),
)
</script>

<template>
  <button
    ref="tile"
    type="button"
    class="item inspectable"
    :data-item="`${item.kind}/${item.slug}`"
    @click="open"
    @pointerdown="onPointerDown"
    @contextmenu="onContextMenu"
    @mouseenter="onEnter"
    @mouseleave="onMouseLeave"
  >
    <span class="picture">
      <SkillItemDisc :image="item.image" :backdrop="item.backdrop" :cutout="item.cutout" />
      <HoldRing v-if="pressing" />
    </span>
    <span class="guide-icon-name name">{{ item.name(lang) }}</span>
    <TooltipPopup v-if="showTooltip && tile && rows.length > 0" :target-element="tile">
      <template #content>
        <TooltipCard :rows />
      </template>
    </TooltipPopup>
  </button>
</template>

<style scoped>
.item {
  min-width: 0;
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  text-align: center;
  cursor: pointer;
  transition: opacity var(--transition-fast);
}

.picture {
  position: relative;
  display: grid;
  width: fit-content;
  margin: 0 auto;
}

.name {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  /* Half the gap to the next column on each side. */
  margin-inline: -2px;
  overflow-wrap: break-word;
}
</style>
