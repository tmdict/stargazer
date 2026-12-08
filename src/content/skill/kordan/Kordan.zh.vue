<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>“斗猎围场”为围场内友军提供的攻击力加成属于非永久增益。</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          “斗猎围场”对来自外部的伤害和治疗的降低同样适用于神器伤害：同一次神器攻击，围场内的角色（无论敌我）受到的伤害低于围场外的角色。
        </p>
        <p>因此面对敌方的伤害类神器时，布阵应尽量让己方英雄在围场内作战。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
