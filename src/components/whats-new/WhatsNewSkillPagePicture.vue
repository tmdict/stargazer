<script setup lang="ts">
/* A hero's skill page in small: the skills in two columns across the page
   with the Heroes tab at its edge, then the same page with the hero list slid
   in from that edge. The page is dark in both looks, and the hero list follows
   the site's look. */

import { computed } from 'vue'

import GuidePortrait from '@/components/guide/GuidePortrait.vue'
import HelpMock from '@/components/help/HelpMock.vue'
import HelpScene from '@/components/help/HelpScene.vue'
import HelpTextLines from '@/components/help/HelpTextLines.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import { useHelpLocale } from '@/composables/useHelpLocale'
import type { SlotKey } from '@/lib/types/skill'
import { useGameDataStore } from '@/stores/gameData'
import { appLabel, curatedHeroName, slotLabel } from '@/utils/skillLabels'

const lang = useHelpLocale()
const gameData = useGameDataStore()

const HERO = 'peggy'
const DRAWER_HEROES = 48

// Each column's skills. A skill with `note` shows a note's box under its text.
const COLUMNS: readonly { slot: SlotKey; lines: number[]; note?: boolean }[][] = [
  [
    { slot: 'ultimate', lines: [96, 88, 70], note: true },
    { slot: 'skill2', lines: [92, 60] },
  ],
  [
    { slot: 'mastery', lines: [90, 74] },
    { slot: 'ex', lines: [94, 82, 56] },
  ],
]

const NOTE_LINES = [100, 70]

const STATES = [
  { slot: 'from', open: false },
  { slot: 'to', open: true },
] as const

const drawerHeroes = computed(() =>
  gameData.characters.slice(0, DRAWER_HEROES).map((character) => character.name),
)
</script>

<template>
  <HelpScene>
    <template v-for="state in STATES" :key="state.slot" #[state.slot]>
      <HelpMock class="frame">
        <div class="page dark-content" data-theme="dark">
          <div class="hero">{{ curatedHeroName(HERO, lang) }}</div>
          <div class="columns">
            <div v-for="(column, i) in COLUMNS" :key="i" class="column">
              <div v-for="skill in column" :key="skill.slot" class="skill">
                <span class="heading">{{ slotLabel(skill.slot, lang) }}</span>
                <HelpTextLines :widths="skill.lines" />
                <SkillSnippet v-if="skill.note" class="note">
                  <HelpTextLines :widths="NOTE_LINES" />
                </SkillSnippet>
              </div>
            </div>
          </div>
        </div>
        <div class="drawer" :class="{ open: state.open }">
          <span class="tab">{{ appLabel('heroes', lang) }}</span>
          <div v-if="state.open" class="list">
            <GuidePortrait v-for="slug in drawerHeroes" :key="slug" :slug :lang :size="30" />
          </div>
        </div>
      </HelpMock>
    </template>
  </HelpScene>
</template>

<style scoped>
.frame {
  position: relative;
  overflow: hidden;
}

.page {
  height: calc(100% + 2 * var(--help-mock-pad));
  margin: calc(-1 * var(--help-mock-pad));
  padding: var(--help-mock-pad);
  background: var(--color-bg-primary);
  color: var(--color-text-primary);
}

.hero {
  margin-bottom: 12px;
  font-size: 1.05rem;
  font-weight: 700;
}

.columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  padding-right: 22px;
}

.column,
.skill {
  display: grid;
  align-content: start;
}

.column {
  gap: 16px;
}

.skill {
  gap: 7px;
}

.heading {
  margin-bottom: 2px;
  padding-bottom: 5px;
  border-bottom: 1.5px solid var(--color-text-primary);
  font-size: 0.82rem;
  font-weight: 700;
}

.skill .note {
  margin-top: 3px;
}

.drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
}

.drawer.open {
  width: 52%;
  background: var(--color-bg-primary);
  box-shadow: var(--shadow-float);
}

.tab {
  position: absolute;
  top: 34px;
  right: 100%;
  padding: 9px 5px;
  border-radius: var(--radius-large) 0 0 var(--radius-large);
  background: var(--color-primary);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  white-space: nowrap;
  writing-mode: vertical-rl;
}

.list {
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 6px;
  height: 100%;
  padding: 12px;
  overflow: hidden;
}
</style>
