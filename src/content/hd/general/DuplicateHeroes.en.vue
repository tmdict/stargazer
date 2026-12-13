<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <h2>Two copies of a hero</h2>
  <p>
    With Trial Cards a side can field the same hero more than once. Their effects do not all count
    twice.
  </p>
  <p>
    A buff is given once, by the frontmost copy: the buffs of <GuideHeroName slug="perseus" />,
    <GuideHeroName slug="zandrok" /> and <GuideHeroName slug="smokey-meerky" />, the Objectives of
    <GuideHeroName slug="ravion" /> and the ATK SPD buff of <GuideHeroName slug="valka" />. Another
    copy adds nothing to it.
  </p>
  <p>
    Healing and shields come from every copy: healing from
    <GuideHeroName slug="smokey-meerky" /> and <GuideHeroName slug="ludovic" />, shields from
    <GuideHeroName slug="antandra" />.
  </p>
  <p>
    Circles of <GuideHeroName slug="velara" /> on the same spot seem to act as one: one Haste
    reduction, and one heal each second.
  </p>
</template>
