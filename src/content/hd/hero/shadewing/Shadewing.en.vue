<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="shadewing" slot-key="awakening" name="Enhance Force">
    <p>
      Equipment that keeps an ally from losing HP at the start of a battle costs Shadewing his buffs
      too: he gains nothing when the ally in front of him carries
      <DuelItemName name="peers-call" />, <DuelItemName name="reclusive-sage" /> or
      <DuelItemName name="bygone-cloak" />.
    </p>
    <p>
      The buffs still come when the side's artifact is <DuelItemName name="lethal-elixir" />,
      <DuelItemName name="rustport-anchor" /> or <DuelItemName name="hymn-of-sacrifice" />.
    </p>
    <p class="reading-secondary">
      The Life Drain and ATK icons under Shadewing show whether the skill worked.
    </p>
  </DuelSkillPart>
</template>
