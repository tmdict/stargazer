<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import SkillRule from '@/components/skill/SkillRule.vue'
</script>

<template>
  <SkillRule name="What counts as a stat">
    <p>
      <strong>Movement Speed</strong> counts. The reductions from <GuideHeroName slug="alsa" /> and
      <GuideHeroName slug="alna" /> count for skills that react to stat reductions, such as those of
      <GuideHeroName slug="indris" /> and <GuideHeroName slug="eryndor" />.
    </p>
    <p>
      <strong>Normal attack range</strong> counts. <GuideHeroName slug="indris" /> can remove the
      increase from <GuideHeroName slug="aliceth" />, which takes
      <GuideHeroName slug="mirael" /> from 3 tiles to 5, and the immunity to stat reductions from
      <GuideHeroName slug="rolan" /> blocks the reduction from <GuideHeroName slug="alna" />.
    </p>
    <p>
      <strong>Energy on Hit</strong> counts. The reduction from
      <GuideHeroName slug="viperian" /> counts for <GuideHeroName slug="indris" />.
    </p>
    <p>
      <strong>Dodge Chance</strong> counts. The buff from <GuideHeroName slug="lorsan" /> does not
      work on a hero whose stat buffs <GuideHeroName slug="indris" /> has disabled.
    </p>
    <p>
      <strong>Not stats:</strong> Inspiration and Intimidation, changes to damage dealt or taken,
      Energy given or taken directly, and a longer time airborne.
      <GuideHeroName slug="indris" /> does not remove the damage reduction of
      <GuideHeroName slug="tilaya" />, for example.
    </p>
    <p>
      <strong>Probably stats</strong>, but not tested one by one: Energy recovery efficiency and the
      chance for normal attacks to miss. The debuffs of <GuideHeroName slug="pandora" /> set off
      reactions to stat reductions, and which of the two does so is not known.
    </p>
    <p>
      A helpful effect is not always a stat buff, and a harmful one is not always a stat reduction.
    </p>
  </SkillRule>
</template>
