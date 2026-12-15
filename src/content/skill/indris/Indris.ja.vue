<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>
          通常攻撃で放つ3本の矢は、いずれも通常攻撃として扱われます。ただし、その数え方は効果によって異なります。
        </p>
        <p>SPについては、通常攻撃1回が2回分として数えられ、回復量はネフィルの約2倍になります。</p>
        <p>
          ザルドの「狩りの残響」によるバフは、3本の矢すべてを強化します。カスティーのバフによる追加ダメージは、一度に放つ3本の矢のうち、対象1体にしか発生しません。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
