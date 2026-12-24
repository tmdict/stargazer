<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Nara.data'
import words from './Nara.json'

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
      <SkillSnippet :title="t('interaction-detail')" collapsed>
        <p>{{ t('protected-skipped') }}</p>
        <p>{{ t('skipped-by-side') }}</p>
        <p>{{ t('control') }}</p>
        <p>{{ t('pull-moved') }}</p>
        <p>{{ t('second-pull') }}</p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.blockMap1" :caption="t('map-1')" />
          <GridSnippet :grid-style="gridStyles.blockMap2" :caption="t('map-2')" />
          <GridSnippet :grid-style="gridStyles.blockMap3Front" :caption="t('map-3')" />
          <GridSnippet :grid-style="gridStyles.blockMap3Back" :caption="t('map-3')" />
          <GridSnippet :grid-style="gridStyles.blockMap4" :caption="t('map-4')" />
          <GridSnippet :grid-style="gridStyles.blockMap5" :caption="t('map-5')" />
        </GridSnippetRow>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
