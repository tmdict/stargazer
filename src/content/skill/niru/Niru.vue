<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Niru.data'
import words from './Niru.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('targets-himself') }}</p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('search-order') }}</p>
        <ul>
          <li><NoteText :text="t('ring-1')" /></li>
          <li><NoteText :text="t('ring-2')" /></li>
          <li>{{ t('and-so-on') }}</li>
        </ul>
        <p>{{ t('enemy-team') }}</p>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>{{ t('includes-summons') }}</p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('devour-buff') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
