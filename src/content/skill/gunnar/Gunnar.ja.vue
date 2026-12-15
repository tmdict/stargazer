<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-tile">
        <p>「絶対防御」は、「災厄中枢」の上にいる味方に非永続バフを付与します。</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          「災厄中枢」による攻撃力と射程の上昇は、レトゥムが生存していて、対象の味方がそのマスにとどまっている間だけ持続します。味方がマスを離れると、約3秒後に2つの効果が終了し、「災厄中枢」も消失します。その後にレトゥムの後方1マスへ戻っても、「災厄中枢」は復活しません。レトゥムが撃破されると、「災厄中枢」と2つの効果は直ちに消失します。
        </p>
        <p>
          「災厄中枢」は、味方の本来の射程を考慮しません。近距離の英雄は、本来の射程内まで歩いて近づいてから攻撃するため、マスを離れて効果を失います。ペルセウス（射程1マス）やコリン（射程2マス）がその例です。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
