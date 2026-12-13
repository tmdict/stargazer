<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.en.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.en.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Evie.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>
          When the battle starts, Evie targets her symmetrical tile. The scanned tiles are her
          symmetrical tile plus the six tiles around it. Evie still investigates even if the
          symmetrical tile is blocked.
        </p>
        <RuleSymmetricalTile />
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.enemyTarget1" layout="inline" />
          <GridSnippet :grid-style="gridStyles.enemyTarget2" layout="inline" />
        </div>
        <p>
          After these tiles, Evie investigates the remaining enemies one at a time, nearest first,
          counting tiles from her symmetrical tile. Between enemies at the same distance, the one on
          the lowest hex ID is targeted first.
        </p>
        <p>
          When on enemy team, the enemy on the highest hex ID is targeted first (180° rotation).
        </p>
        <p>
          The boards below number the order for an Evie on tile 9 and, on the enemy team, for an
          Evie on tile 37. The tiles marked 1 are investigated at once, and the numbers outside the
          board are places outside the battlefield.
        </p>
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.orderAlly" layout="inline" />
          <GridSnippet :grid-style="gridStyles.orderEnemy" layout="inline" />
        </div>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          Evie's teleport and Thane's opening blink happen in the order the two teams act. If Evie's
          team acts first, she teleports first and an enemy Thane lands around her new position. If
          Thane's team acts first, he lands around her starting position before she teleports.
        </p>
        <p>
          Ravion chooses the allies for Designated Duty before Evie teleports, so she can be one of
          them. Mind where she starts.
        </p>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
    <template #skill3>
      <SkillSnippet title-key="guide-targeting">
        <p>
          When the battle starts, Evie's quill follows the rearmost ally (the teammate positioned
          furthest back in the formation), Evie herself is excluded.
        </p>
        <p>Rearmost is decided by hex ID:</p>
        <ul>
          <li><strong>Ally Team Evie:</strong> the ally on the lowest hex ID.</li>
          <li><strong>Enemy Team Evie:</strong> the ally on the highest hex ID (180° rotation).</li>
        </ul>
        <p>
          The targeting arrow shows only the initial target, later in the battle the quill moves to
          the ally with the highest cumulative damage dealt.
        </p>
        <GridSnippet :grid-style="gridStyles.allyTarget" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          The quill's ATK bonus takes effect with Evie's first action. So it counts for an ally's
          skill that reacts to buffs at the start of a battle, for example Silven's Oath of Fealty,
          as long as Evie acts before that ally.
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
