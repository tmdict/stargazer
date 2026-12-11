<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="dot">
        <p>
          持续伤害指中毒、燃烧、流血等持续性状态造成的伤害或生命流失。反复命中的技能不会仅因为每秒造成一次伤害就算作持续伤害。
        </p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="interaction">
        <p>
          只有成功扣除面前格队友的生命值时，翼才会获得攻击力加成、生命汲取和护盾。若该队友闪避了这次扣除，或当时无法损失生命值，翼将一无所获，例如战斗开始时的斯克嘉莉德、达米安或五月。面前格是西尔维娜时，翼仍可获得增益。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
