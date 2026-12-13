<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="shadewing" slot-key="skill3" name="蚀命羽咒">
    <p>
      <DuelItemName name="illusion-censer" />造成的生命流失和<DuelItemName
        name="bone-amulet"
      />的灼烧会计入诅咒值。<DuelItemName name="witchfire-bone" />、<DuelItemName
        name="crimson-gem"
      />、<DuelItemName name="lethal-elixir" />、<DuelItemName
        name="bloodlust-cleaver"
      />和<DuelItemName name="dead-tide-sail" />造成的伤害则不计入。
    </p>
    <p>
      装备<DuelItemName
        name="bone-amulet"
      />的英雄每次释放技能和普通攻击都会附加灼烧，因此诅咒值累积得很快。多名装备者攻击同一敌人时效果不会叠加。建议交给输出高的英雄。
    </p>
    <p>
      诅咒爆发的伤害上限取决于翼的攻击力。<DuelItemName
        name="mask-of-fury"
      />可以提高上限，<DuelItemName name="abyssal-mask" />和<DuelItemName
        name="abyssal-bell"
      />则直接提高伤害。伤害达不到上限时，只提高上限的作用不大。
    </p>
    <p>
      只有当翼在敌方英雄因<DuelItemName name="peers-call" />或<DuelItemName
        name="reclusive-sage"
      />而处于无敌状态期间被击败时，该英雄才能避开诅咒。
    </p>
  </DuelSkillPart>
  <DuelSkillPart hero="shadewing" slot-key="awakening" name="觉醒之力">
    <p>
      让队友在战斗开始时不会损失生命值的装备同样会让翼失去增益：面前格的队友装备了<DuelItemName
        name="peers-call"
      />、<DuelItemName name="reclusive-sage" />或<DuelItemName
        name="bygone-cloak"
      />时，翼一无所获。
    </p>
    <p>
      己方灵器为<DuelItemName name="lethal-elixir" />、<DuelItemName
        name="rustport-anchor"
      />或<DuelItemName name="hymn-of-sacrifice" />时，翼仍可获得增益。
    </p>
  </DuelSkillPart>
</template>
