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
        <p>敌人能量条下方的紫色条显示其诅咒值，可据此确认某个效果是否计入。</p>
        <p>
          计入的效果包括：翼自身的“血毒之羽”和“利爪穿刺”造成的创伤、米瑞尔的“灼骨烈焰”、萨忒娜“热情洋溢”的“点燃”、波妮的“衰老”、亚莉克希“天护光翼”造成的生命流失、格温妮丝“烈焰之矢”的“燃烧”以及柳博米尔的“噬命花丛”。
        </p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="interaction">
        <p>
          只有成功扣除面前格队友的生命值时，翼才会获得攻击力加成、生命汲取和护盾。若该队友闪避了这次扣除，或当时无法损失生命值，翼将一无所获，例如战斗开始时的斯克嘉莉德、达米安或五月。面前格是西尔维娜时，翼仍可获得增益，因为她在战斗开始片刻之后才离开自己的格子。
        </p>
        <p>翼下方的生命汲取和攻击力图标可以显示技能是否生效。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
