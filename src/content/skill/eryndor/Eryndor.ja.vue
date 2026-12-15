<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="debuff">
        <p>
          ステータス減少効果には、攻撃力、物理・魔法防御、速度、治癒、移動速度、SP回復を下げる効果が含まれます。
        </p>
        <p>
          味方1体が敵1体に付与できる「不運」は、デバフをいくつ与えても1スタックだけです。「不運」は、デバフが終了した後も残ります。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
