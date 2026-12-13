<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.en.vue'
import { gridStyles } from './Peggy.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>
          Each royal guard appears on the first free tile around Peggy, in this order: straight
          ahead, front left, front right, back left, back right, straight behind (1 to 6 on the
          board below). The two guards of the start of a battle take the first two free tiles.
        </p>
        <p>
          A tile with a hero or an obstacle on it is not free, so an ally on a front tile moves a
          guard to the next tile in the order. When no tile around Peggy is free, a guard appears on
          a taken tile in the same order. One that appears on an obstacle can walk off it to the far
          side of a wall.
        </p>
        <GridSnippet :grid-style="gridStyles.order" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          Peggy summons the guards with her first action. A skill that picks its target after that
          can pick a guard, for example Lily May's Rainstorm Ballet, Nazrik's Prey, Bonnie's Aging
          or Nerion's opening drowning, when Peggy's team acts first. Silvina's First Strike cannot
          mark a guard, but her strike can be redirected to one.
        </p>
        <p>
          A guard that appears next to an enemy Kordan lets him cast Dominance Ring at once, again
          only when Peggy's team acts first. One that appears right in front of an enemy Perseus
          makes him use a normal attack before his opening Divine Rend.
        </p>
        <p>
          A guard is never given Ravion's Objective, chosen as Antandra's guarded ally or marked as
          Kazim's prey.
        </p>
        <p>
          A guard sent to one side draws the enemy frontline toward it, which protects allies who
          can attack without moving. Area attacks aimed at a guard still hit allies near it.
        </p>
        <p>
          A guard appears next to an enemy Kordan in the placements below. Each board shows one of
          them, with the guards numbered in the order they appear.
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.kordanMap1" caption="Map I" />
          <GridSnippet :grid-style="gridStyles.kordanMap3" caption="Map III" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile24" caption="Map IV" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile28" caption="Map IV" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile8Near" caption="Map IV" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile8Far" caption="Map IV" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile21" caption="Map V" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile16" caption="Map V" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile18" caption="Map V" />
        </GridSnippetRow>
        <p>On Maps II, IV and V a guard can appear right in front of an enemy Perseus.</p>
        <p>
          An ally on one of Peggy's front tiles sends a guard to the side. On Map IV, as on the
          board below, the enemy frontline (purple) goes for the guards, away from allies placed on
          the blue tiles.
        </p>
        <GridSnippet :grid-style="gridStyles.sideMap4" />
        <p>
          On Map II, Peggy behind the wall with little room around her sends guards over it, toward
          the enemy sooner. With no free tile around her both guards appear on the wall and cross
          it, as on the first board below, and with one free tile only one guard crosses, as on the
          second. The guards can draw the opening ultimate of an enemy Kordan or Perseus, or take
          the attacks of Gwyneth or Lily May for the frontline. Perseus's ultimate and Thador's
          knockdown can still reach allies behind the wall, so send a hero who advances with the
          guards, or keep only one ally near Peggy.
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.wallMap2" />
          <GridSnippet :grid-style="gridStyles.wallMap2OneFree" />
        </GridSnippetRow>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="summon">
        <p>
          The bonus needs summons from 3 or more different allies alive at the same time. Daimon's
          Stitchy and Bryon's Elona do not count toward the 3, even though other effects, such as
          Florabelle's, treat them as summons.
        </p>
        <p>A summon that cannot be targeted does not receive the bonus.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
