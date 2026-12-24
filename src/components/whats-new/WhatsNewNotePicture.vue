<script setup lang="ts">
/* A hero's skill note in small: the note's box with its title, lines that
   stand for its text, and one of the note's own example boards. */

import GridSnippet from '@/components/grid/GridSnippet.vue'
import HelpMock from '@/components/help/HelpMock.vue'
import HelpScene from '@/components/help/HelpScene.vue'
import HelpTextLines from '@/components/help/HelpTextLines.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles as evieBoards } from '@/content/skill/evie/Evie.data'
import { gridStyles as peggyBoards } from '@/content/skill/peggy/Peggy.data'
import { gridStyles as thaneBoards } from '@/content/skill/thane/Thane.data'

// Each hero's board, and the title of the note it sits in.
const NOTES = {
  peggy: { title: 'interaction-detail', board: peggyBoards.sideMap4 },
  thane: { title: 'guide-targeting-detail', board: thaneBoards.landingOwn },
  evie: { title: 'guide-targeting', board: evieBoards.enemyTarget1 },
} as const

defineProps<{ hero: keyof typeof NOTES }>()

const TEXT_LINES = [94, 80, 88, 62]

const t = useNoteWords()
</script>

<template>
  <HelpScene>
    <template #from>
      <HelpMock class="dark-content" data-theme="dark">
        <SkillSnippet class="note" :title="t(NOTES[hero].title)">
          <div class="body">
            <HelpTextLines :widths="TEXT_LINES" />
            <GridSnippet class="board" :grid-style="NOTES[hero].board" />
          </div>
        </SkillSnippet>
      </HelpMock>
    </template>
  </HelpScene>
</template>

<style scoped>
.help-mock .note {
  margin-top: 0;
}

.body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 44%;
  align-items: center;
  gap: 10px;
}

.body .board {
  width: 100%;
  margin: 0;
}
</style>
