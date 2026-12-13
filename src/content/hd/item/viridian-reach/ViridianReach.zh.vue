<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <DuelItemName name="companionship" />把装备者的普通攻击距离缩短为1格，<DuelItemName
      name="viridian-reach"
    />则把它变为20格。两者同时作用于远程英雄时，灵器的效果占上风，因为灵器在装备之后生效。
  </p>
  <p>这一结果取决于生效顺序，并不是适用于所有攻击距离变化的通则。</p>
</template>
