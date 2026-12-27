<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Pandora.data'
import words from './Pandora.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('grid-rows') }}</p>
        <p>{{ t('same-row-rearmost') }}</p>
        <p>{{ t('rearmost') }}</p>
        <ul>
          <li><NoteText :text="t('ally-team')" /></li>
          <li><NoteText :text="t('enemy-team')" /></li>
        </ul>
        <p>{{ t('teammate-passed-over') }}</p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('buffs-on-entry') }}</p>
        <p>{{ t('enemy-effects-on-entry') }}</p>
        <p>{{ t('still-picked') }}</p>
        <p>{{ t('reinier-switch') }}</p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet :title="t('summon')">
        <p>{{ t('box-summon') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
