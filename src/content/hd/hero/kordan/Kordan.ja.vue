<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="kordan" slot-key="ultimate" name="巨剣の闘魂">
    <p>
      霊器の効果は、全員の最初の行動が終わった後に発動します。そのため、ゴーダンは攻撃側と防衛側のどちらにいても、これから<DuelItemName
        name="hymn-of-sacrifice"
      />で撃破される英雄でも、そのまま対象に選びます。
    </p>
  </DuelSkillPart>
</template>
