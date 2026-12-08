<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #awakening>
      <SkillSnippet title-key="summon">
        <p>
          该加成需要同时存活来自3名及以上不同友军的召唤物。戴蒙的守护灵和布莱恩的艾洛娜不计入其中，尽管芙拉贝尔等英雄的效果会将它们视为召唤物。
        </p>
        <p>无法被选为目标的召唤物不会获得该加成。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
