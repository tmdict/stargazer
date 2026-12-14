<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nerion" slot-key="ex" name="Abyssal Embrace">
    <p>
      Equipment takes effect in the order of the first actions. Against an attacking Nerion the
      defender's
      <DuelItemName name="hunting-armor" />, <DuelItemName name="survivor" />,
      <DuelItemName name="peers-call" />, <DuelItemName name="bygone-cloak" />,
      <DuelItemName name="reclusive-sage" />, <DuelItemName name="grandmaster-crown" /> and
      <DuelItemName name="decaying-ring" /> come too late to save the target. Against a defending
      Nerion they work.
    </p>
    <p>
      Nerion's own equipment counts for the damage, for example
      <DuelItemName name="mask-of-fury" /> or <DuelItemName name="grandmaster-crown" />. Equipment
      on an ally that buffs him, such as <DuelItemName name="grandmaster-crown" />, counts only when
      its carrier acts before him.
    </p>
    <p>
      Artifacts take effect after the first actions, so an artifact on either side usually does not
      stop the opening drowning, for example <DuelItemName name="hymn-of-sacrifice" />.
      <DuelItemName name="bone-scroll" /> is an exception: it takes effect earlier than artifacts
      usually do and can save a Mauler target.
    </p>
  </DuelSkillPart>
</template>
