<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="gunnar" slot-key="ultimate" name="湮灭指令">
    <p>
      当<DuelItemName
        name="hymn-of-sacrifice"
      />在战斗开始时击败勒图姆后，“灾厄枢纽”可能仍然可见，但不再提供增益。此时该友军身上的增益图标来自装备或灵器。
    </p>
    <p>
      <DuelItemName
        name="viridian-reach"
      />是勒图姆注释中关于攻击距离较短的友军的说明的例外：获得其效果的英雄无法移动，因此即使是近战英雄也会在原地进行普通攻击，而不会先靠近目标。
    </p>
  </DuelSkillPart>
</template>
