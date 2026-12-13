<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nara" slot-key="skill2" name="Phantom Chains">
    <p>
      Depending on which side acts first, these protect a hero from the pull:
      <DuelItemName name="proud-greaves" />, <DuelItemName name="lethal-elixir" />,
      <DuelItemName name="bloodlust-cleaver" />, <DuelItemName name="dead-tide-sail" />, and
      <GuideHeroName slug="galahad" /> made steadfast by an artifact.
      <DuelItemName name="peers-call" /> and <DuelItemName name="bygone-cloak" /> make a Nara on the
      defending side choose another enemy. A Nara on the attacking side does not switch, since the
      whole attacking team acts before the defending team.
    </p>
    <p>
      <GuideHeroName slug="pang" /> under <DuelItemName name="verdant-shoot" /> still has his own
      control immunity when Nara chooses her target, which is before the artifact takes effect.
      <GuideHeroName slug="silvina" />'s First Strike lands after the artifact takes effect, so its
      stun can apply to him.
    </p>
    <p>
      <DuelItemName name="lethal-elixir" /> and <DuelItemName name="hymn-of-sacrifice" /> can also
      cancel the pull by controlling Nara. A Nara who is unaffected as she casts is safe from both:
      her state begins before artifacts take effect.
    </p>
    <p>
      In Honor Duel the second level of Enhance Force needs Mythic tier. So only a Mythic Nara is
      unaffected as she casts Phantom Chains, and only her pull lowers the Vitality and the max HP
      of the enemy it pulls.
    </p>
  </DuelSkillPart>
</template>
