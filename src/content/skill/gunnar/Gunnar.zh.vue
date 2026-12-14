<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-tile">
        <p>“绝对防御”会为“灾厄枢纽”内的友军提供非永久增益。</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          “灾厄枢纽”的攻击力和普通攻击距离加成仅在勒图姆存活且该友军停留在枢纽所在格时有效。友军离开后，加成约3秒后消失，“灾厄枢纽”也随之消失，此后即使回到勒图姆身后也不会重新生成。勒图姆被击败时，“灾厄枢纽”和两项加成立即消失。
        </p>
        <p>
          “灾厄枢纽”不看友军自身的普通攻击距离。近战英雄仍会先走到自身的攻击距离内再攻击，因此会离开枢纽所在格并失去加成，例如珀尔修斯（攻击距离1格）或科林（攻击距离2格）。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
