<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="summon">
        <p>
          ゾーヤが戦闘準備時に設置するレーザー塔2基は、召喚ユニットとして扱われません。機銃塔は召喚ユニットとして扱われます。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
