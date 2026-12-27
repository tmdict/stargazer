<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Evie.data'
import words from './Evie.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('symmetrical-scan') }}</p>
        <RuleSymmetricalTile />
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.enemyTarget1" />
          <GridSnippet :grid-style="gridStyles.enemyTarget2" />
        </GridSnippetRow>
        <p>{{ t('remaining-enemies') }}</p>
        <p>{{ t('enemy-team') }}</p>
        <p>{{ t('boards') }}</p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.orderAlly" />
          <GridSnippet :grid-style="gridStyles.orderEnemy" />
        </GridSnippetRow>
      </SkillSnippet>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('thane-order') }}</p>
        <p>{{ t('ravion-objective') }}</p>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
    <template #skill3>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('quill-target') }}</p>
        <p>{{ t('quill-rearmost') }}</p>
        <ul>
          <li><NoteText :text="t('quill-ally-team')" /></li>
          <li><NoteText :text="t('quill-enemy-team')" /></li>
        </ul>
        <p>{{ t('teammate-passed-over') }}</p>
        <p>{{ t('quill-later') }}</p>
        <GridSnippet :grid-style="gridStyles.allyTarget" />
      </SkillSnippet>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('quill-atk') }}</p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
