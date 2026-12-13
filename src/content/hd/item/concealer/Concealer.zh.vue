<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <DuelItemName name="gaze" />和<DuelItemName
      name="concealer"
    />的说明都提到“对称位置”，但所指的格子不同。<DuelItemName
      name="gaze"
    />指的是镜像位置，即以双方半场的分界线为轴的对称格；<DuelItemName
      name="concealer"
    />指的是点对称位置，即以战场中心为对称点、与装备者相对的格子。
  </p>
  <p>
    装备者是否处于霸体状态并不能决定<DuelItemName name="concealer" />是否生效。对<GuideHeroName
      slug="silvina"
    />、<GuideHeroName slug="nara" />、<GuideHeroName slug="hugin" />、搭配<DuelItemName
      name="bloodlust-cleaver"
    />的<GuideHeroName slug="brutus" />、搭配<DuelItemName name="misery-lamp" />的<GuideHeroName
      slug="cecia"
    />以及<GuideHeroName slug="lily-may" />（她不会瞬移）有效；对<GuideHeroName
      slug="ravion"
    />、<GuideHeroName slug="igor" />、<GuideHeroName slug="callan" />、<GuideHeroName
      slug="ludovic"
    />、<GuideHeroName slug="damian" />以及搭配<DuelItemName name="speed-seed" />的<GuideHeroName
      slug="ulmus"
    />无效。
  </p>
  <p>场上存在<GuideHeroName slug="velara" />的法阵时它同样不会生效，这看起来是游戏缺陷。</p>
  <p>
    <DuelItemName
      name="concealer"
    />要求装备者的邻近格中没有友军，价格也高，因此很少被购买。作为体验奖励出现时最值得考虑。
  </p>
</template>
