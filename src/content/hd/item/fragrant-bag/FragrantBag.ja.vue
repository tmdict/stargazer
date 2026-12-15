<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    この3つの霊器は、英雄だけでなく召喚ユニットにもバフを付与します。ただし、説明文で対象を「英雄」としている装備や霊器が、すべてそうだというわけではありません。
  </p>
  <p>
    味方が撃破されると、英雄は<DuelItemName
      name="fragrant-bag"
    />のバフを失いますが、召喚ユニットにはバフが残ることがあります。
  </p>
</template>
