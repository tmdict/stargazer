<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import { gridStyles } from './LethalElixir.data'
</script>

<template>
  <p>
    With this artifact <GuideHeroName slug="smokey-meerky" /> teleport to where the most enemies
    stand as the battle starts, and once it is upgraded the aroma stuns after each teleport. Facing
    it, place the heroes your team depends on away from your main group, and mind the 2 tiles the
    aroma reaches.
  </p>
  <p>
    This matters most for <GuideHeroName slug="silvina" /> with <DuelItemName name="pale-crown" />.
    Her opening First Strike deals 2.2 times damage, and a stun that interrupts it can decide the
    battle.
  </p>
  <p>
    The boards show an example formation on each map. Each keeps a core hero such as
    <GuideHeroName slug="silvina" /> away from the rest of the team, so that the stun does not reach
    her: the rest of the team is in purple, the tiles for the core hero are in blue, and a tile of
    your side where the enemy <GuideHeroName slug="smokey-meerky" /> can land is in gold.
  </p>
  <GridSnippetRow>
    <GridSnippet :grid-style="gridStyles.mapI" caption="Map I" />
    <GridSnippet :grid-style="gridStyles.mapII" caption="Map II" />
    <GridSnippet :grid-style="gridStyles.mapIIIFront" caption="Map III" />
    <GridSnippet :grid-style="gridStyles.mapIIIBack" caption="Map III" />
    <GridSnippet :grid-style="gridStyles.mapIV" caption="Map IV" />
    <GridSnippet :grid-style="gridStyles.mapV" caption="Map V" />
  </GridSnippetRow>
  <p>
    If you field a hero who vanishes when the battle starts, such as
    <GuideHeroName slug="lily-may" />, <GuideHeroName slug="damian" /> or
    <GuideHeroName slug="shadewing" />, the enemy <GuideHeroName slug="smokey-meerky" /> do not move
    this way.
  </p>
</template>
