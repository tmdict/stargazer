<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nara" slot-key="skill2" name="Phantom Chains">
    <p>
      In Honor Duel the attacking side takes its first actions first. So a protection may not be
      active yet when an attacking Nara chooses her target, and be active by the time a defending
      Nara chooses.
    </p>
    <p>
      Depending on that timing, these protect a hero from the pull:
      <GuideHeroName slug="ravion" />'s Objective, <DuelItemName name="proud-greaves" />,
      <DuelItemName name="lethal-elixir" />, <DuelItemName name="bloodlust-cleaver" />,
      <DuelItemName name="dead-tide-sail" />, and <GuideHeroName slug="galahad" /> made steadfast by
      an artifact. <DuelItemName name="peers-call" /> and <DuelItemName name="bygone-cloak" /> make
      her choose another enemy when their protection is active before she checks.
    </p>
    <p>
      <GuideHeroName slug="pang" /> under <DuelItemName name="verdant-shoot" /> still has his own
      control immunity when Nara chooses her target, which is before the artifact takes effect.
      <GuideHeroName slug="silvina" />'s First Strike lands after the artifact takes effect, so its
      stun can apply to him.
    </p>
    <p>
      <DuelItemName name="lethal-elixir" /> and <DuelItemName name="hymn-of-sacrifice" /> can also
      cancel the pull by controlling Nara.
    </p>
    <p>
      In Honor Duel a skill has its Supreme+ effects from Epic tier, so from Epic the pull also
      lowers the Vitality and the max HP of the enemy it pulls.
    </p>
  </DuelSkillPart>
</template>
