<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Saida.data'
import words from './Saida.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #awakening>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('search-order') }}</p>
        <ul>
          <li><NoteText :text="t('ring-1')" /></li>
          <li><NoteText :text="t('ring-2')" /></li>
          <li>{{ t('and-so-on') }}</li>
        </ul>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.order" />
          <GridSnippet :grid-style="gridStyles.example" />
        </GridSnippetRow>
        <p>{{ t('enemy-team') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
