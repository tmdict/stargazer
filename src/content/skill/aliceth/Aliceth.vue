<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Aliceth.data'
import words from './Aliceth.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet :title="t('teammate-title')">
        <p>{{ t('teammate-search') }}</p>
        <p>{{ t('teammate-rings') }}</p>
        <ul>
          <li><NoteText :text="t('ring-1')" /></li>
          <li><NoteText :text="t('ring-2')" /></li>
          <li>{{ t('and-so-on') }}</li>
        </ul>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.rowScan1" />
          <GridSnippet :grid-style="gridStyles.rowScan2" />
        </GridSnippetRow>
        <p>{{ t('teammate-scan') }}</p>
        <p>{{ t('teammate-enemy-team') }}</p>
      </SkillSnippet>
      <SkillSnippet :title="t('opponent-title')">
        <p>{{ t('furthest') }}</p>
        <p>{{ t('furthest-distance') }}</p>
        <p>{{ t('furthest-tie') }}</p>
        <ul>
          <li><NoteText :text="t('ally-team')" /></li>
          <li><NoteText :text="t('enemy-team')" /></li>
        </ul>
        <p>{{ t('opponent-passed-over') }}</p>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
