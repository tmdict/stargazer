<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="peggy" slot-key="ultimate" name="Princess' Rally">
    <p>
      Royal guards are on the board before artifacts take effect, so many artifacts reach them. They
      get the buffs of <DuelItemName name="inspiring-horn" />, <DuelItemName name="fragrant-bag" />,
      <DuelItemName name="crimson-gem" />, <DuelItemName name="luxurious-sachet" />,
      <DuelItemName name="relic-shard" />, <DuelItemName name="illusion-censer" /> and
      <DuelItemName name="crystal-cell" />, and an enemy's <DuelItemName name="gruglin-mask" /> and
      <DuelItemName name="illusion-censer" /> work on them.
    </p>
    <p>
      A guard can be the frontmost unit for <DuelItemName name="art-of-ruling" /> and
      <DuelItemName name="crystal-cell" />, and the rearmost for
      <DuelItemName name="celestial-call" />, <DuelItemName name="abyssal-whispers" /> and
      <DuelItemName name="viridian-reach" />. When Peggy attacks, a guard can also be picked by
      <DuelItemName name="swifty-book" />, <DuelItemName name="lucky-cage" />,
      <DuelItemName name="hunters-spear" /> and <DuelItemName name="flame-orb" />.
    </p>
    <p>
      Guards get nothing from <DuelItemName name="swordheart-oathstone" />,
      <DuelItemName name="unity-pompom" />, <DuelItemName name="hymn-of-sacrifice" />,
      <DuelItemName name="proud-greaves" />, <DuelItemName name="astral-rain" />,
      <DuelItemName name="golden-blooms" />, <DuelItemName name="pure-nectar" />,
      <DuelItemName name="sacred-wings" />, <DuelItemName name="crystal-dew" /> and
      <DuelItemName name="fortune-touch" />. They also miss the Haste of
      <DuelItemName name="art-of-ruling" /> and of <DuelItemName name="lightbearer-badge" /> and the
      enemy effect of <DuelItemName name="inspiring-horn" />, and they do not count for the
      condition that ends <DuelItemName name="fragrant-bag" />.
    </p>
    <p>
      Equipment that does not reach them: <DuelItemName name="decaying-ring" />,
      <DuelItemName name="bone-amulet" />, <DuelItemName name="stalwart-helmet" />,
      <DuelItemName name="frost-walker" /> and <DuelItemName name="coexistence" />. Only the guards
      of the start of a battle take over the stats Peggy gains from her own equipment.
    </p>
    <p>
      With <DuelItemName name="concealer" />, Peggy is moved to the opposite tile, but her guards
      appear around the tile she was placed on.
    </p>
  </DuelSkillPart>
</template>
