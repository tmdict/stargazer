<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="evie" slot-key="ultimate" name="隐秘审讯">
    <p>
      <DuelItemName name="hymn-of-sacrifice" />、<DuelItemName
        name="abyssal-whispers"
      />和<DuelItemName
        name="celestial-call"
      />不会选中伊芙。当她是最靠前或最靠后的英雄时，会顺延选中下一名英雄。
    </p>
    <p>
      <DuelItemName name="art-of-ruling" />和<DuelItemName
        name="crystal-cell"
      />同样会跳过她：战斗开始时的增益会给予下一名最靠前或最靠后的英雄。
    </p>
    <p>
      <DuelItemName name="proud-greaves" />在伊芙瞬移之前就已选定英雄，其免疫控制效果则在之后生效。
    </p>
  </DuelSkillPart>
</template>
