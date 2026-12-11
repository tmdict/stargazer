<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="silvina" slot-key="skill2" name="First Strike">
    <p>Ways to answer an enemy Silvina's First Strike:</p>
    <ul>
      <li>
        Take the hit with <GuideHeroName slug="brutus" /> or <DuelItemName name="hunting-armor" />,
        or steer it onto a sturdy hero such as <GuideHeroName slug="thador" /> or
        <GuideHeroName slug="pang" />.
      </li>
      <li>
        At equal Haste the attacking Silvina strikes first, so keeping her card for this matchup can
        help. <DuelItemName name="mask-of-fury" /> or Haste from an artifact can reverse the order.
      </li>
      <li>
        Interrupt the strike with <GuideHeroName slug="eironn" /> at Mythic tier,
        <GuideHeroName slug="smokey-meerky" /> under <DuelItemName name="lethal-elixir" />, or the
        level 1 stun of <DuelItemName name="hymn-of-sacrifice" />.
        <GuideHeroName slug="ludovic" /> near the target can also stun her with his Enhance Force.
      </li>
      <li>
        Surround the target with walls and allies to disrupt her follow-up attacks. A push or a
        bounce after First Strike can keep her from finishing the target.
      </li>
    </ul>
  </DuelSkillPart>
</template>
