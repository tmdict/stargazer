<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    被召唤的英雄在战斗开始后片刻才登场，因此更早选定目标的效果都会漏掉它。它得不到<GuideHeroName
      slug="ravion"
    />的任务牌，被抽取属性的英雄所装备的<DuelItemName name="peers-call" />也不会把它计入。
  </p>
  <p>
    它出现在被抽取属性的英雄的邻近格。若邻近格全被占据，它会与那名英雄重叠，那名英雄片刻后被移到别处。由于召唤位置取决于那名英雄所在的位置，当“疾雨之舞”让<GuideHeroName
      slug="lily-may"
    />移动，或<DuelItemName name="concealer" />让装备者瞬移后，它可能出现在敌方半场。
  </p>
  <p>
    它可以获得以英雄为对象的装备效果，例如<DuelItemName
      name="grandmaster-crown"
    />；若出现在<DuelItemName
      name="peers-call"
    />装备者的邻近格，也能获得其效果。击败它不会触发<DuelItemName
      name="inspiring-horn"
    />，因为战斗开始时它并未上阵。
  </p>
  <p>
    为身前友军提供增益的装备（例如<DuelItemName
      name="bell-of-valor"
    />）仍然作用于被抽取属性的英雄，而不是被召唤的英雄，即使两者重叠在同一格。要求邻近格没有友军的<DuelItemName
      name="concealer"
    />和<DuelItemName
      name="night-raven"
    />对被抽取属性的英雄依然有效，因为它们在召唤之前生效；被召唤的英雄自身永远无法满足该条件。
  </p>
  <p>战斗超时、按存活英雄数量判定胜负时，它不计入英雄数量。</p>
  <p>
    被召唤的英雄从所有半神或恶魔英雄中选出，包括该模式中无法上阵的英雄，例如<GuideHeroName
      slug="rolan"
    />。
  </p>
</template>
