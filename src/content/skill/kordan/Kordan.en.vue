<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.en.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.en.vue'
import { gridStyles } from './Kordan.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>The hunting circle's ATK bonus is a temporary buff for allies standing inside it.</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          The hunting circle's reduction to damage and healing from outside also covers artifact
          damage: from the same artifact hit, a unit inside the circle, on either team, takes less
          damage than one outside it.
        </p>
        <p>
          So against an enemy's damage artifact, position your team so that your heroes fight inside
          the circle.
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="guide-targeting">
        <p>
          Dominance Ring starts with full Energy, so Kordan casts it with his first action when an
          enemy is within 1 tile. A hero who is untargetable before any unit acts is never picked. A
          hero who becomes invincible with their own first action can still be picked if Kordan acts
          first.
        </p>
        <p>
          On Map V the two sides' tiles touch: tile 18 faces tile 25, and tile 21 faces tile 28. A
          Kordan placed on one of them next to an enemy casts Dominance Ring as the battle starts.
        </p>
        <GridSnippet :grid-style="gridStyles.mapV" />
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
