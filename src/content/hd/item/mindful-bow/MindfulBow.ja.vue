<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    この装備が追加で発射する弾は、通常攻撃として扱われません。装着者にも、弾が命中した英雄にもSPを与えず、<DuelItemName
      name="astral-rain"
    />のように通常攻撃の回数を数える効果でも数えられません。
  </p>
  <p>たとえば、この弾が<GuideHeroName slug="lucca" />に命中しても、SPは変化しません。</p>
</template>
