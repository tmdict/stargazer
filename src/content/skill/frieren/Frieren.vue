<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Frieren.data'
import words from './Frieren.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('grid-rows') }}</p>
        <p>{{ t('same-row-frontmost') }}</p>
        <p>{{ t('frontmost') }}</p>
        <ul>
          <li><NoteText :text="t('ally-team')" /></li>
          <li><NoteText :text="t('enemy-team')" /></li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
