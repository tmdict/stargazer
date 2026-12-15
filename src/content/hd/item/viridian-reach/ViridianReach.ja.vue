<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <DuelItemName name="companionship" />は装着者の通常攻撃の射程を1マスに減らし、<DuelItemName
      name="viridian-reach"
    />は20マスにします。遠距離の英雄に両方の効果がかかった場合は、霊器の効果が優先されます。霊器は装備より後に効果が発動するためです。
  </p>
  <p>この結果は発動順によるもので、射程が変わるあらゆる場合に当てはまるルールではありません。</p>
</template>
