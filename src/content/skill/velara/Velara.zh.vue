<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>
          “无赦秘仪”的属性转移属于非永久增益。不过，拥有觉醒之力时，属性转移会持续到战斗结束，不再视为非永久增益。
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          法阵被点亮的瞬间处于霸体状态的敌人不会受到其急速降低效果；只要一直留在法阵范围内，霸体状态结束后也不会受到该效果。离开法阵范围后再次进入的敌人则会受到急速降低。
        </p>
        <p>
          例如开场时可能处于霸体状态的沙利叶，以及刚领到其任务牌的英雄。五月开场时同样处于霸体状态，但“疾雨之舞”会让她离开法阵范围后再回来，因此她会受到急速降低。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
