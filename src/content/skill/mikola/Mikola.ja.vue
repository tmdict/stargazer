<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="temp-buff">
        <p>
          「栄光舞台」による攻撃力上昇は、マンカラのチームが舞台を支配している間、味方全体に付与される非永続バフです。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
