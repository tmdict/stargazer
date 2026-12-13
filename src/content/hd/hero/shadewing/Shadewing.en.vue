<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="shadewing" slot-key="skill3" name="Withering Curse">
    <p>
      The HP loss from <DuelItemName name="illusion-censer" /> and the burn from
      <DuelItemName name="bone-amulet" /> count toward the curse. The damage of
      <DuelItemName name="witchfire-bone" />, <DuelItemName name="crimson-gem" />,
      <DuelItemName name="lethal-elixir" />, <DuelItemName name="bloodlust-cleaver" /> and
      <DuelItemName name="dead-tide-sail" /> does not.
    </p>
    <p>
      With <DuelItemName name="bone-amulet" />, every skill and normal attack of its carrier sets
      the burn, so the curse builds fast. Several carriers on one enemy do not add up. Give it to a
      hero who deals a lot of damage.
    </p>
    <p>
      The curse's damage is capped by Shadewing's ATK. <DuelItemName name="mask-of-fury" /> raises
      the cap, while <DuelItemName name="abyssal-mask" /> and
      <DuelItemName name="abyssal-bell" /> raise the damage itself. Raising the cap alone helps
      little when the damage does not reach it.
    </p>
    <p>
      A hero avoids the curse only if Shadewing is defeated while their invincibility from
      <DuelItemName name="peers-call" /> or <DuelItemName name="reclusive-sage" /> lasts.
    </p>
  </DuelSkillPart>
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
  </DuelSkillPart>
</template>
