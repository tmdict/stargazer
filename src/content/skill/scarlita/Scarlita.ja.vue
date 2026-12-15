<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff">
        <p>
          覚醒の力を解放していると、シールドを付与された味方は物理・魔法防御の非永続バフも受けます。シールドだけでは、非永続的なステータスバフには該当しません。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
