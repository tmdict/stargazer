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
          “灾厄枢纽”不看友军自身的普通攻击距离。普通攻击距离为1格或2格的友军（例如珀尔修斯或科林）之所以会失去加成，是因为他们仍会先走到自身原本的攻击距离内再攻击，从而离开了枢纽所在格。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
