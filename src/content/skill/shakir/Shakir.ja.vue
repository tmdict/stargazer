<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff">
        <p>
          「天下無敵」により、この攻撃力上昇は「狂狼のオーラ」の範囲内にいる味方にも非永続バフとして適用されます。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
