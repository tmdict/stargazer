<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Silvina.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          Silvina first checks her symmetrical tile. If an opponent is there, they become the
          target.
        </p>
        <RuleSymmetricalTile />
        <p>
          If the symmetrical tile is empty, Silvina searches for the nearest opponent in a clockwise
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
          Silvina lands on a free tile next to her target: the one farthest from where she started,
          so she ends up behind the target as seen from her starting tile. If no tile next to the
          target is free, she takes the farthest free tile one ring further out. The gold tile on
          each board below is where she lands.
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingFrom9" />
          <GridSnippet :grid-style="gridStyles.landingFrom7" />
          <GridSnippet :grid-style="gridStyles.landingFrom6" />
        </GridSnippetRow>
        <p>
          The target is fixed before Silvina jumps. If that enemy can no longer be targeted when she
          lands, she strikes the nearest enemy she can target from her landing tile instead, and the
          damage and the stun follow the enemy she strikes.
        </p>
        <p>
          An enemy who is only invincible is not replaced. Whether the damage and the stun then
          apply is checked separately, after the target is chosen.
        </p>
        <p>
          Control that lands on Silvina before she strikes interrupts her First Strike, for example
          the bewitch from Mehira's Alluring Mirage at the start of a battle, or the stun from
          Ludovic's Enhance Force when he stands near her target.
        </p>
        <p>
          Walls and allies around the target get in the way of her follow-up attacks, and a push or
          a bounce right after First Strike can keep her from finishing the target.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
