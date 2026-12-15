<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="zorya" slot-key="ultimate" name="見守りの輪">
    <p>
      ザレリヤのSPに関するルールは、グローリーマッチの霊器と装備にも適用されます。霊器や装備でザレリヤが得るはずのSPは攻撃力の上昇に変わり、SPを減らす霊器や装備の効果を受けてもザレリヤのSPは減りません。
    </p>
    <p>
      対象の霊器は<DuelItemName name="art-of-ruling" />、<DuelItemName
        name="lithe-larkspur"
      />、<DuelItemName name="relic-shard" />、<DuelItemName name="astra-shine" />、<DuelItemName
        name="glowing-blossom"
      />、<DuelItemName name="fragrant-bag" />、<DuelItemName
        name="inspiring-horn"
      />、<DuelItemName name="crystal-dew" />です。対象の装備は<DuelItemName
        name="exquisite-leather"
      />、<DuelItemName name="fallen-dagger" />、<DuelItemName name="gaze" />、<DuelItemName
        name="voice-of-sacrifice"
      />、<DuelItemName name="robe-of-cemetery" />、<DuelItemName
        name="colorful-exoplanet"
      />、<DuelItemName name="spirit-devourer" />、<DuelItemName
        name="reclusive-sage"
      />、<DuelItemName name="energy-nexus" />です。
    </p>
    <p>
      ザレリヤが<DuelItemName
        name="voice-of-sacrifice"
      />を装着してもSPは失われず、前方1マスの味方は非永続バフを変わらず受けられます。<GuideHeroName
        slug="perseus"
      />、<GuideHeroName slug="orion" />、<GuideHeroName
        slug="lily-may"
      />と相性の良い組み合わせです。
    </p>
    <p>
      <DuelItemName
        name="breeze-rider"
      />は、衝撃波を放つたびに味方全体のSPを消費します。ザレリヤのSPは減らないため、強力な衝撃波を続けて放てます。
    </p>
  </DuelSkillPart>
</template>
