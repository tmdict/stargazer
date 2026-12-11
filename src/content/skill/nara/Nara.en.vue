<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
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
      <SkillSnippet title-key="interaction">
        <p>
          An enemy who is invincible, unaffected or steadfast when Nara checks her target is
          skipped, and she takes the next enemy she can pull. If the protection comes after she has
          chosen, the pull is cancelled and is not sent at another enemy.
        </p>
        <p>
          Control on Nara cancels the pull, for example Perseus's or Kordan's ultimate or Silvina's
          First Strike. With Enhance Force Lv. 2 Nara is unaffected for 3 seconds when she casts
          Phantom Chains, so control no longer cancels the pull.
        </p>
        <p>
          Other heroes can move the pulled enemy: an ally Kordan's hunting circle can knock it away,
          an ally Lucca can bring it to his own starting tile, and an ally Cyran's black hole can
          draw it in. Hugin is pulled and then snaps back to his own position. Sinbad, who moves to
          the back 6 seconds into a battle, and Bonnie, who turns into black mist every 10 seconds,
          can avoid the pull.
        </p>
        <p>
          When walls or allies who cannot move block her way after a failed pull, Nara can try again
          once the 4-second cooldown is over.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
