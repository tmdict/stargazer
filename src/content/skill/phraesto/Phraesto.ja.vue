<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>戦闘準備時に設置されるプルーストの最初の幻影は、召喚ユニットではありません。</p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="summon">
        <p>新たに召喚される幻影は、召喚ユニットとして扱われます。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
