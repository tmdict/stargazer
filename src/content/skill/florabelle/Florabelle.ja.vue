<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>
          フラベルが召喚するユニットは、英雄ではなく召喚ユニットとして扱われます。時間切れになった戦闘の勝敗を生存している英雄の数で決めるモードでは、数に含まれません。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
