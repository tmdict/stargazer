<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Silvina.data'
import words from './Silvina.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('symmetrical-first') }}</p>
        <RuleSymmetricalTile />
        <p>{{ t('spiral') }}</p>
        <ul>
          <li><NoteText :text="t('ring-1-tiles')" /></li>
          <li><NoteText :text="t('ring-2-tiles')" /></li>
          <li>{{ t('and-so-on') }}</li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>{{ t('walk-direction') }}</p>
      </SkillSnippet>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('landing-tile') }}</p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingFrom9" />
          <GridSnippet :grid-style="gridStyles.landingFrom7" />
          <GridSnippet :grid-style="gridStyles.landingFrom6" />
        </GridSnippetRow>
        <p>{{ t('target-lost') }}</p>
        <p>{{ t('invincible-target') }}</p>
        <p>{{ t('control') }}</p>
        <p>{{ t('follow-up') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
