<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="silvina" slot-key="skill2" name="先发制人">
    <p>应对敌方西尔维娜“先发制人”的方法：</p>
    <ul>
      <li>
        用<GuideHeroName slug="brutus" />或<DuelItemName
          name="hunting-armor"
        />承受这一击，或者把它引向<GuideHeroName slug="thador" />、<GuideHeroName
          slug="pang"
        />等坚韧的英雄。
      </li>
      <li>
        急速相同时，进攻方的西尔维娜先出手，因此可以把她的卡牌留到这种对局。<DuelItemName
          name="mask-of-fury"
        />或灵器提供的急速可以逆转先后顺序。
      </li>
      <li>
        可用神话的<GuideHeroName slug="eironn" />、配合<DuelItemName
          name="lethal-elixir"
        />的<GuideHeroName slug="smokey-meerky" />，或<DuelItemName
          name="hymn-of-sacrifice"
        />1级的眩晕打断这一击。目标附近的<GuideHeroName
          slug="ludovic"
        />也可以用“觉醒之力”将她眩晕。
      </li>
      <li>
        用障碍和友军围住目标，可以干扰她的后续攻击。在“先发制人”之后将她推开或弹开，可以阻止她击败目标。
      </li>
    </ul>
  </DuelSkillPart>
</template>
