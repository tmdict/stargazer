<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>普通攻击射出的三支箭都算普通攻击，但不同效果对它们的计数方式不同。</p>
        <p>在能量方面，一次攻击按2次计算，回复量约为那非的两倍。</p>
        <p>赞东“猎敌回响”的增益会强化每一支箭。科丝蒂的增益在一次齐射中只对一个目标附加伤害。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
