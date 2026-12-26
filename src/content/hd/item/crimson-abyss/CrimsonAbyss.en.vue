<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <p>
    Its Ultimate costs HP and no Energy, so the carrier casts it as soon as the battle starts and
    again each time its cooldown ends. This does not work for a hero whose Ultimate uses up Energy
    over time: <GuideHeroName slug="velara" />, <GuideHeroName slug="galahad" />,
    <GuideHeroName slug="faramor" />, <GuideHeroName slug="shakir" />,
    <GuideHeroName slug="pang" />, <GuideHeroName slug="marcille" />,
    <GuideHeroName slug="senea" /> and <GuideHeroName slug="zorya" />.
  </p>
  <p>
    <GuideHeroName slug="nara" /> does not cast at once either, because her Ultimate waits for an
    enemy with low HP. <GuideHeroName slug="alsa" /> casts at once and enters her stance, but each
    slam after that still needs Energy.
  </p>
  <p>
    A carrier with less than 30% HP is left with 1 HP by the cost and does not die from it, and
    keeps casting whenever the cooldown ends.
  </p>
</template>
