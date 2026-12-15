<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <p>
    シールドが必ず回復量の計算に含まれるとは限りません。<GuideHeroName
      slug="tilaya"
    />が戦闘中ずっと自身にシールドを付与していても、この装備による回復がまったく発生しないことがあります。英雄自身のスキルで戦闘開始直後に付与されるシールドは、装備の効果が発動するより前に付与され、計算に含まれない場合があります。
  </p>
  <p>
    一方、<GuideHeroName slug="hugin" />が<GuideHeroName
      slug="tilaya"
    />に付与するシールドと、<GuideHeroName
      slug="antandra"
    />がほかの味方に付与するシールドは計算に含まれます。この装備は、<GuideHeroName
      slug="damian"
    />が作るおもちゃの戦車を回復することもあります。
  </p>
  <p>シールドが計算に含まれるのが付与された時点なのか、消費された時点なのかはわかっていません。</p>
</template>
