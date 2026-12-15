<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="energy-denial">
        <p>
          「冥蛇」の憑依は、敵がダメージを受けた時に回復するSPを減らします。すでに持っているSPを奪うことはありません。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
