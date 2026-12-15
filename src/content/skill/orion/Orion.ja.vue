<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff" body-key="temp-buff-definition">
        <p>
          「配下」になれるのは、味方1体につき1回だけです。同じ味方からさらにバフを受けても、「エンチャント」の持続時間が再び延長されることはありません。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
