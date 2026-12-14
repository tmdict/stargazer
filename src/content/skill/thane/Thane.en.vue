<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.en.vue'
import { gridStyles } from './Thane.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>A column is the straight line of tiles from Thane's tile toward the opposing side.</p>
        <p>
          Thane duels the rearmost opponent in his own column (1), then in the column to his left
          (2), then in the column to his right (3). Left and right are as Thane faces the opposing
          side, so they swap for Thane on the enemy team (180° rotation).
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet title-key="guide-targeting-detail" collapsed>
        <p>
          The opponents are fixed when the battle starts, from where the enemy heroes stand then. A
          column with no enemy hero is skipped. An opponent who moves or becomes untargetable stays
          his opponent, and no other hero takes their place.
        </p>
        <p>
          Thane lands on the free tile next to his opponent that is the fewest tiles from where he
          stands. When several are equally far, he takes the first of them in a fixed order of
          directions around his opponent. That order stays the same on the battlefield for both
          teams, so it does not turn with his side. It is also why the order for an opponent on his
          left is not the mirror image of the one on his right. The first three boards below are for
          a Thane on the ally team, the last three for one on the enemy team. If every tile around
          the opponent is taken, he lands on the nearest one anyway.
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingOwn" caption="His own column" />
          <GridSnippet :grid-style="gridStyles.landingLeft" caption="Column to his left" />
          <GridSnippet :grid-style="gridStyles.landingRight" caption="Column to his right" />
        </GridSnippetRow>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingEnemyOwn" caption="His own column" />
          <GridSnippet :grid-style="gridStyles.landingEnemyLeft" caption="Column to his left" />
          <GridSnippet :grid-style="gridStyles.landingEnemyRight" caption="Column to his right" />
        </GridSnippetRow>
      </SkillSnippet>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          While a duel lasts, his opponent cannot start a skill that opens a battle, for example
          Silvina's First Strike or Nara's Phantom Chains. The skill is cast once the duel ends, not
          lost: Satrana's and Bonnie's opening skills come late in the same way. An opponent who is
          unaffected or invincible is not held back.
        </p>
        <p>
          A skill already being cast when Thane arrives is not stopped. Kordan next to an enemy
          casts Dominance Ring with his first action, before Thane blinks.
        </p>
        <p>
          Thane's blink and Evie's opening teleport happen in the order the two teams act. If
          Thane's team acts first, he lands around her starting position, otherwise around her new
          one. Thane becomes unaffected with his first action, before he blinks, so Nara's Phantom
          Chains passes him over when he acts before her.
        </p>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
