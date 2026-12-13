<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.zh.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.zh.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>战斗开始时：</p>
        <ul>
          <li>如果五月处于防守一方且有多个目标可以打断，她会优先选择最前方的对手。</li>
          <li>如果五月处于进攻一方且有多个目标可以打断，她会优先选择最后方的对手。</li>
          <li>如果五月没有可以打断的目标，她将改为使用"疾雨之舞"。</li>
        </ul>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          五月有两种成长方式。她生命条和能量条下方的经验条会随每次普通攻击和技能积累，积满时获得一次成长。拥有“啜饮甘霖”后，每当一名友军给予她临时的属性增益，她也会立即成长，每名友军限一次。每次成长会让她接下来的4次攻击附带真实伤害；“啜饮甘霖”达到3级后，还会让下一次“疾雨之舞”在原有的6次攻击之外再多攻击2次。
        </p>
        <p>
          来自友军增益的成长，只要增益在五月开始攻击之前生效，就会完整计入开场的“疾雨之舞”：可以是在她闪现到目标身边之前，也可以是在闪现与第一次攻击之间。若有n名友军提供增益，开场的“疾雨之舞”共有6+2n次攻击，其中4n次（若攻击次数不足4n次则为全部）附带成长带来的真实伤害，足以在开场就击败一名前排敌人。
        </p>
        <p>非永久属性提升效果指有持续时间的增益，或仅在她处于某个区域内时才生效的增益。</p>
        <p>
          施放者首次行动时就给予的增益可以赶上，例如伊芙的“胜利预告”。大多数增益会有短暂延迟，能否赶上取决于延迟的长短。法拉莫尔和戴蒙的增益几乎立即生效，沙利叶的任务牌和赞东的“冲锋号令”通常也能赶上。沙利叶的任务牌会交给后排英雄，因此更容易及时生效。其他计入但有延迟的增益包括呼金的“火力全开”、奎茵觉醒后的“无赦秘仪”、梅希拉的“欢愉鞭挞”、斯克嘉莉德给低生命值友军的增益，以及达米安和莱卡的增益。
        </p>
        <p>
          在她移动之前就已布下的区域增益，只要她起始时位于区域内，或她的目标位于区域内，就会计入。对于沿路径生效的增益（如赞东的增益），要看她的目标所在的位置，而不只是她自己的格子。在她开始攻击之后才生效的增益仍会让她成长：为剩余的攻击附加真实伤害，并且在“啜饮甘霖”3级后为正在进行的“疾雨之舞”增加2次攻击。
        </p>
        <p>她的目标是布阵时游戏目标线所指示的敌人，但可能随英雄的移动而改变。</p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
