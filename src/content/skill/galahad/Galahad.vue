<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Galahad.data'
import words from './Galahad.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('summon')">
        <p>{{ t('shadow') }}</p>
      </SkillSnippet>
    </template>
    <template #skill2>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('hp-loss') }}</p>
        <p>{{ t('separate-effects') }}</p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('search-order') }}</p>
        <ul>
          <li><NoteText :text="t('ring-1-rear-first')" /></li>
          <li><NoteText :text="t('ring-2-rear-first')" /></li>
          <li>{{ t('and-so-on') }}</li>
        </ul>
        <p>{{ t('enemy-team') }}</p>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>{{ t('skips-summons') }}</p>
      </SkillSnippet>
      <SkillSnippet :title="t('summon')">
        <p>{{ t('marked-shadow') }}</p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('merlin-buffs') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
