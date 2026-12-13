<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="kordan" slot-key="ultimate" name="巨剑斗魂">
    <p>
      灵器效果在英雄首次行动之后才生效，因此无论攻守，戈丹仍会选中即将被<DuelItemName
        name="hymn-of-sacrifice"
      />击败的英雄。
    </p>
  </DuelSkillPart>
</template>
