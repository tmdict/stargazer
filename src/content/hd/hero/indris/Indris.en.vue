<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="indris" slot-key="skill2" name="True Sight">
    <p>Items count the three arrows of his normal attack in different ways.</p>
    <p>
      For <DuelItemName name="astral-rain" /> one attack counts as 3 hits, so Indris fills it about
      three times as fast as <GuideHeroName slug="perseus" />.
      <DuelItemName name="mindful-bow" /> adds nothing to his count.
    </p>
    <p>
      For Energy one attack counts as 2, and this stays the same with the five arrows of
      <DuelItemName name="eclipsed-bow" />.
    </p>
    <p><DuelItemName name="self-devourer" /> adds its damage on every arrow.</p>
    <p>
      <DuelItemName name="vine-hammer" /> counts a volley as one attack. Its extra damage comes on
      the fifth attack, with <DuelItemName name="eclipsed-bow" /> too. Why this differs from
      <DuelItemName name="astral-rain" /> is not known.
    </p>
    <p>
      So Indris builds <DuelItemName name="astral-rain" /> fast and feeds
      <DuelItemName name="breeze-rider" /> a lot of Energy.
    </p>
  </DuelSkillPart>
</template>
