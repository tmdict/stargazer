<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="peggy" slot-key="ultimate" name="海螺号角">
    <p>
      卫兵在灵器效果生效之前就已在场，因此许多灵器会对他们生效。他们可以获得<DuelItemName
        name="inspiring-horn"
      />、<DuelItemName name="fragrant-bag" />、<DuelItemName name="crimson-gem" />、<DuelItemName
        name="luxurious-sachet"
      />、<DuelItemName name="relic-shard" />、<DuelItemName
        name="illusion-censer"
      />和<DuelItemName name="crystal-cell" />的增益，敌方的<DuelItemName
        name="gruglin-mask"
      />和<DuelItemName name="illusion-censer" />也会作用于他们。
    </p>
    <p>
      卫兵可以成为<DuelItemName name="art-of-ruling" />和<DuelItemName
        name="crystal-cell"
      />的最靠前单位，以及<DuelItemName name="celestial-call" />、<DuelItemName
        name="abyssal-whispers"
      />和<DuelItemName
        name="viridian-reach"
      />的最靠后单位。佩吉为进攻方时，卫兵还可能被<DuelItemName name="swifty-book" />、<DuelItemName
        name="lucky-cage"
      />、<DuelItemName name="hunters-spear" />和<DuelItemName name="flame-orb" />选中。
    </p>
    <p>
      卫兵无法从<DuelItemName name="swordheart-oathstone" />、<DuelItemName
        name="unity-pompom"
      />、<DuelItemName name="hymn-of-sacrifice" />、<DuelItemName
        name="proud-greaves"
      />、<DuelItemName name="astral-rain" />、<DuelItemName name="golden-blooms" />、<DuelItemName
        name="pure-nectar"
      />、<DuelItemName name="sacred-wings" />、<DuelItemName name="crystal-dew" />和<DuelItemName
        name="fortune-touch"
      />获得任何效果。他们同样得不到<DuelItemName name="art-of-ruling" />和<DuelItemName
        name="lightbearer-badge"
      />的急速以及<DuelItemName name="inspiring-horn" />对敌方的效果，也不计入<DuelItemName
        name="fragrant-bag"
      />的失效条件。
    </p>
    <p>
      对卫兵无效的装备：<DuelItemName name="decaying-ring" />、<DuelItemName
        name="bone-amulet"
      />、<DuelItemName name="stalwart-helmet" />、<DuelItemName
        name="frost-walker"
      />和<DuelItemName name="coexistence" />。只有战斗开始时的卫兵会继承佩吉从自身装备获得的属性。
    </p>
    <p>
      携带<DuelItemName
        name="concealer"
      />时，佩吉会被移到对侧的格子，但卫兵仍出现在她布阵时所在格子的周围。
    </p>
  </DuelSkillPart>
</template>
