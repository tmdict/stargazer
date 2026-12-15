<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nerion" slot-key="ex" name="冥海の抱擁">
    <p>
      装備の効果は、各英雄が最初に行動する順番で発動します。ネルヴァが攻撃側の場合、防衛側の<DuelItemName
        name="hunting-armor"
      />、<DuelItemName name="survivor" />、<DuelItemName name="peers-call" />、<DuelItemName
        name="bygone-cloak"
      />、<DuelItemName name="reclusive-sage" />、<DuelItemName
        name="grandmaster-crown"
      />、<DuelItemName
        name="decaying-ring"
      />は発動が間に合わず、対象を守れません。ネルヴァが防衛側の場合は、これらの装備が有効に働きます。
    </p>
    <p>
      ネルヴァ自身の装備はダメージに反映されます。<DuelItemName
        name="mask-of-fury"
      />や<DuelItemName name="grandmaster-crown" />がその例です。<DuelItemName
        name="grandmaster-crown"
      />のように、味方が装着してネルヴァにバフを与える装備は、装着者がネルヴァより先に行動する場合にのみ反映されます。
    </p>
    <p>
      霊器の効果は全員の最初の行動が終わった後に発動するため、どちらのチームの霊器でも、戦闘開始時の「水難」マークの付与は基本的に防げません。<DuelItemName
        name="hymn-of-sacrifice"
      />がその例です。<DuelItemName
        name="bone-scroll"
      />は例外です。通常の霊器よりも早く効果が発動するため、対象がババリアの英雄であれば守ることができます。
    </p>
  </DuelSkillPart>
</template>
