<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>
          「鮮血の恵み」の「鮮血の渇望」状態は非永続バフです。ただし、「血を捧げよ」を解放していると戦闘終了まで持続するため、非永続バフとは見なされなくなります。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
