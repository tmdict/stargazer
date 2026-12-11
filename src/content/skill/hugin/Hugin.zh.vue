<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff">
        <p>“机械联动装置”为装置上的友军提供的攻击力加成属于非永久增益。</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          “机械联动装置”的攻击力加成和“神奇盾甲”带来的能量，对处于场外的友军同样有效，例如达米安或辛巴达。
        </p>
        <p>若该友军的输出在队伍中占比不高，攻击力加成的价值有限。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
