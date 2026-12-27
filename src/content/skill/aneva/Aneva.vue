<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Aneva.data'
import words from './Aneva.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('search') }}</p>
        <RuleSymmetricalTile />
        <p>{{ t('empty-tile') }}</p>
        <ul>
          <li><NoteText :text="t('ring-1-tiles')" /></li>
          <li><NoteText :text="t('ring-2-tiles')" /></li>
          <li>{{ t('and-so-on') }}</li>
        </ul>
        <p>{{ t('within-ring') }}</p>
        <ul>
          <li><NoteText :text="t('ally-team')" /></li>
          <li><NoteText :text="t('enemy-team')" /></li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('opponent-passed-over') }}</p>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
