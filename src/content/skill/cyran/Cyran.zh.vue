<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="interaction">
        <p>
          迪尔格雷的普通攻击有两种动作：左手击打和法杖击打。法杖击打的收招似乎更快，因此在急速和养成相同的情况下，使用法杖击打的迪尔格雷会更早释放第一次终极技能。
        </p>
        <p>若双方使用相同的动作，则进攻方的迪尔格雷先释放。</p>
        <p>距离和站位也有影响：它们会改变第一次普通攻击命中的时间，进而改变获得的能量。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
