<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <DuelItemName name="gaze" />と<DuelItemName
      name="concealer"
    />の説明文にはどちらも「対称位置」と書かれていますが、指しているマスは異なります。<DuelItemName
      name="gaze"
    />の場合は、両サイドの境界線を挟んで鏡写しになる対称マスです。<DuelItemName
      name="concealer"
    />の場合は点対称の位置、つまりフィールドの中心を挟んで装着者の正反対にあるマスです。
  </p>
  <p>
    <DuelItemName
      name="concealer"
    />が発動するかどうかは、装着者がスーパーアーマー状態かどうかでは決まりません。発動するのは、<GuideHeroName
      slug="silvina"
    />、<GuideHeroName slug="nara" />、<GuideHeroName slug="hugin" />、<DuelItemName
      name="bloodlust-cleaver"
    />の効果を受けた<GuideHeroName slug="brutus" />、<DuelItemName
      name="misery-lamp"
    />の効果を受けた<GuideHeroName slug="cecia" />、そして<GuideHeroName
      slug="lily-may"
    />（瞬間移動はしません）です。発動しないのは、<GuideHeroName slug="ravion" />、<GuideHeroName
      slug="igor"
    />、<GuideHeroName slug="callan" />、<GuideHeroName slug="ludovic" />、<GuideHeroName
      slug="damian"
    />、そして<DuelItemName name="speed-seed" />の効果を受けた<GuideHeroName slug="ulmus" />です。
  </p>
  <p>
    フィールド上に<GuideHeroName
      slug="velara"
    />の魔法陣があるときも発動しませんが、これは不具合と思われます。
  </p>
  <p>
    <DuelItemName
      name="concealer"
    />は装着者の周囲のマスを空けておく必要があるうえに価格も高いため、購入されることはあまりありません。
  </p>
</template>
