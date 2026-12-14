<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.en.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.en.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Nara.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          Nara first checks her symmetrical tile. If an opponent is there, they become the target.
        </p>
        <RuleSymmetricalTile />
        <p>
          If the symmetrical tile is empty, Nara searches for the nearest opponent in a clockwise
          spiral expanding from that tile's position:
        </p>
        <ul>
          <li><strong>Ring 1:</strong> 6 tiles immediately adjacent</li>
          <li><strong>Ring 2:</strong> 12 tiles at distance 2</li>
          <li>And so on...</li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>
          Ally (targeting opponent) walks clockwise from top-right, while Enemy (targeting opponent)
          walks counter-clockwise from bottom-left (180° rotation).
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          An enemy who is invincible, unaffected or steadfast when Nara checks her target is
          skipped, for example Pang, who is unaffected as a battle starts, and she takes the next
          enemy she can pull. A hero who takes Ravion's Objective is not skipped, because it makes
          them unaffected only a moment into the battle, after she has chosen. If the protection
          comes after she has chosen, the pull is cancelled and is not sent at another enemy.
        </p>
        <p>
          An opening unaffected state makes her skip an enemy only when Nara is on the defending
          side, because the whole attacking team acts before the defending team. A Nara on the
          attacking side still skips a hero whose protection begins before any unit acts, such as
          Kazim, Zorya or Damian.
        </p>
        <p>
          Control on Nara cancels the pull, for example Perseus's ultimate or Silvina's First
          Strike. With Enhance Force Lv. 2 Nara is unaffected for 3 seconds when she casts Phantom
          Chains, so control no longer cancels the pull.
        </p>
        <p>
          Other heroes can move the pulled enemy. An ally Kordan who casts Dominance Ring on the
          enemy's path knocks a ranged enemy back in the middle of the pull, which ends it. The
          enemy he challenged is not knocked back, so that pull goes through. An ally Lucca can
          bring the enemy to his own starting tile, and an ally Cyran's black hole can draw it in
          after the pull. An enemy who moves with a skill of their own, such as Hugin, Sinbad or
          Bonnie, is pulled first and moves away afterwards.
        </p>
        <p>
          When walls or allies who cannot move block her way after a failed pull, Nara can try again
          once the 4-second cooldown is over. The boards show an example on each map.
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.blockMap1" caption="Map I" />
          <GridSnippet :grid-style="gridStyles.blockMap2" caption="Map II" />
          <GridSnippet :grid-style="gridStyles.blockMap3Front" caption="Map III" />
          <GridSnippet :grid-style="gridStyles.blockMap3Back" caption="Map III" />
          <GridSnippet :grid-style="gridStyles.blockMap4" caption="Map IV" />
          <GridSnippet :grid-style="gridStyles.blockMap5" caption="Map V" />
        </GridSnippetRow>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
