<script setup lang="ts">
/* A hero's or an item's card on the Mechanics guide: the mechanics of each skill, each
   a chip that picks it or takes it off. */

import { computed } from 'vue'

import SkillName from '@/components/skill/SkillName.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import IconClose from '@/components/ui/IconClose.vue'
import { tagPicksOf, type MechanicPick } from '@/lib/mechanics'
import { chipPick, effectTags, pickPins, type Pin, type TagVocabulary } from '@/lib/tags'
import type { AppLocale } from '@/lib/types/i18n'
import type { TagPick } from '@/lib/types/skill'
import { entryFacts, entryName, entrySkills, type MechanicEntry } from '@/utils/mechanicEntries'
import { appLabel, mechanicLabel, modifierLabel } from '@/utils/skillLabels'

const props = defineProps<{
  entry: MechanicEntry
  vocabulary: TagVocabulary
  picks: readonly MechanicPick[]
  lang: AppLocale
}>()

const emit = defineEmits<{
  press: [key: string, lit: boolean]
  close: []
  read: []
}>()

const label = (key: string): string => appLabel(key, props.lang)

const facts = computed(() => entryFacts(props.entry, props.lang))

// A skill carries a pick only with all of its modifiers. The hero synergies among
// them have no chip.
const isPicked = (pin: Pin, chip: TagPick): boolean =>
  tagPicksOf(props.picks).some(
    (pick) =>
      pick.tag === chip.tag &&
      pickPins(props.entry.tags, pick, [pin]).length > 0 &&
      chipPick(pick, props.vocabulary).mods.every((mod) => chip.mods.includes(mod)),
  )

const skills = computed(() =>
  entrySkills(props.entry, props.lang)
    .map(({ pin, heading }) => ({
      pin,
      heading,
      tags: effectTags(props.entry.tags, props.vocabulary, pin).map(({ tag, mods }) => ({
        tag,
        // A tag whose name includes its modifier says it once.
        note: props.vocabulary.get(tag)?.solo
          ? undefined
          : mods.map((mod) => modifierLabel(mod, tag, props.lang)).join(', '),
        active: isPicked(pin, { tag, mods }),
      })),
    }))
    .filter(({ tags }) => tags.length > 0),
)
</script>

<template>
  <div>
    <div class="head">
      <div class="name">
        <SkillName :facts>
          <h3>{{ entryName(entry, lang) }}</h3>
        </SkillName>
        <button type="button" class="link-button read reading-meta" @click="emit('read')">
          {{ label('mechanics-read-skills') }}
        </button>
      </div>
      <button type="button" class="close" :aria-label="label('close')" @click="emit('close')">
        <IconClose :size="12" />
      </button>
    </div>
    <p v-if="skills.length === 0" class="hint">{{ label('mechanics-of-hero-none') }}</p>
    <section
      v-for="skill in skills"
      :key="skill.pin"
      class="skill"
      :class="{ single: skill.pin === 'level' }"
    >
      <h4 v-if="skill.pin !== 'level'">{{ skill.heading }}</h4>
      <div class="chips">
        <FilterChip
          v-for="{ tag, note, active } in skill.tags"
          :key="`${tag}:${note}`"
          dark
          :label="mechanicLabel(tag, lang)"
          :note
          :active
          @click="emit('press', tag, active)"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--spacing-md);
  margin-bottom: 14px;
}

.name {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 14px;
}

.read.link-button {
  position: relative;
  font-size: var(--reading-meta-size, var(--reading-small-size));
}

.close {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: none;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
}

.close:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}

.hint {
  margin: 0;
  font-size: var(--reading-secondary-size);
}

.skill {
  display: grid;
  grid-template-columns: 116px minmax(0, 1fr);
  gap: 8px 12px;
  padding: 10px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.skill.single {
  grid-template-columns: minmax(0, 1fr);
}

.skill h4 {
  margin: 0;
  font-size: var(--reading-secondary-size);
}

.chips {
  --chip-dark-font-size: 0.8rem;
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  gap: 6px;
}

.chips :deep(.chip) {
  white-space: normal;
  text-align: start;
}

@media (max-width: 768px) {
  .skill {
    grid-template-columns: minmax(0, 1fr);
  }

  .chips {
    --chip-dark-padding-block: 6px;
  }

  .close {
    width: 36px;
    height: 36px;
  }

  /* Taller to the finger alone. */
  .read::after {
    position: absolute;
    inset: -8px 0;
    content: '';
  }
}
</style>
