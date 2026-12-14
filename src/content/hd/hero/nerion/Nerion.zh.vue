<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nerion" slot-key="ex" name="冥海之拥">
    <p>
      装备效果按首次行动的顺序生效。面对进攻方的涅尔瓦，防守方的<DuelItemName
        name="hunting-armor"
      />、<DuelItemName name="survivor" />、<DuelItemName name="peers-call" />、<DuelItemName
        name="bygone-cloak"
      />、<DuelItemName name="reclusive-sage" />、<DuelItemName
        name="grandmaster-crown"
      />和<DuelItemName
        name="decaying-ring"
      />来不及保护目标；面对防守方的涅尔瓦，这些装备则能生效。
    </p>
    <p>
      涅尔瓦自身的装备会计入伤害，例如<DuelItemName name="mask-of-fury" />或<DuelItemName
        name="grandmaster-crown"
      />。队友身上为他提供增益的装备（如<DuelItemName
        name="grandmaster-crown"
      />），只有装备者先于他行动时才会计入。
    </p>
    <p>
      灵器效果在首次行动之后才生效，因此双方的灵器通常都无法阻止开场的“溺水”，例如<DuelItemName
        name="hymn-of-sacrifice"
      />。<DuelItemName name="bone-scroll" />是例外：它比一般灵器更早生效，可以救下蛮血部落的目标。
    </p>
  </DuelSkillPart>
</template>
