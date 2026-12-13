<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="indris" slot-key="skill2" name="洞察射界">
    <p>普通攻击射出的三支箭，不同装备和灵器的计数方式不同。</p>
    <p>
      对<DuelItemName
        name="astral-rain"
      />而言，一次攻击算3次命中，因此因度厄的积累速度约为<GuideHeroName
        slug="perseus"
      />的三倍。<DuelItemName name="mindful-bow" />不会增加他的计数。
    </p>
    <p>
      在能量方面，一次攻击按2次计算，搭配<DuelItemName name="eclipsed-bow" />射出五支箭时也是如此。
    </p>
    <p><DuelItemName name="self-devourer" />会在每一支箭上附加伤害。</p>
    <p>
      <DuelItemName
        name="vine-hammer"
      />把一次齐射算作一次攻击，额外伤害出现在第五次攻击时，搭配<DuelItemName
        name="eclipsed-bow"
      />时也一样。它为何与<DuelItemName name="astral-rain" />的计数方式不同，目前尚不清楚。
    </p>
    <p>
      因此因度厄能很快叠满<DuelItemName name="astral-rain" />，也能为<DuelItemName
        name="breeze-rider"
      />提供大量能量。
    </p>
  </DuelSkillPart>
</template>
