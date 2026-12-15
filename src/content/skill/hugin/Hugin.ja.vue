<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Hugin.data'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff">
        <p>連動機械による攻撃力上昇は、その上にいる味方に付与される非永続バフです。</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          連動機械による攻撃力上昇と、「ミラクルシールド」発動時のSP回復は、ダミアンやシンドバッドのようにフィールド外にいる味方にも適用されます。
        </p>
        <p>
          フィールド外では、シンドバッドは1番マスの後方1マスにあたる位置に、ダミアンは2番マスの後方1マスにあたる位置に立ちます。下の盤面では、1がシンドバッド、2がダミアンの位置で、それぞれの前方1マスにフーキンがいます。フーキンを1番マスに配置するとシンドバッドが、2番マスに配置するとダミアンが連動機械の上に立つことになります。
        </p>
        <GridSnippet :grid-style="gridStyles.offField" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
