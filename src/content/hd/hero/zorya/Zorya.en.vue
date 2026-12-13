<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="zorya" slot-key="ultimate" name="Circle of Vigil">
    <p>
      Zorya's Energy rule holds for Honor Duel items: Energy an item would give her raises her ATK
      instead, and an item that takes Energy takes none from her.
    </p>
    <p>
      It applies to the artifacts <DuelItemName name="art-of-ruling" />,
      <DuelItemName name="lithe-larkspur" />, <DuelItemName name="relic-shard" />,
      <DuelItemName name="astra-shine" />, <DuelItemName name="glowing-blossom" />,
      <DuelItemName name="fragrant-bag" />, <DuelItemName name="inspiring-horn" /> and
      <DuelItemName name="crystal-dew" />, and to the equipment
      <DuelItemName name="exquisite-leather" />, <DuelItemName name="fallen-dagger" />,
      <DuelItemName name="gaze" />, <DuelItemName name="voice-of-sacrifice" />,
      <DuelItemName name="robe-of-cemetery" />, <DuelItemName name="colorful-exoplanet" />,
      <DuelItemName name="spirit-devourer" />, <DuelItemName name="reclusive-sage" /> and
      <DuelItemName name="energy-nexus" />.
    </p>
    <p>
      Carrying <DuelItemName name="voice-of-sacrifice" /> costs Zorya no Energy, and the ally in
      front of her still gets its temporary buffs. This suits <GuideHeroName slug="perseus" />,
      <GuideHeroName slug="orion" /> or <GuideHeroName slug="lily-may" />.
    </p>
    <p>
      <DuelItemName name="breeze-rider" /> spends the team's Energy on each shockwave. Zorya keeps
      hers, so it feeds one strong shockwave after another.
    </p>
  </DuelSkillPart>
</template>
