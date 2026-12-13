<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import SkillRule from '@/components/skill/SkillRule.vue'
</script>

<template>
  <SkillRule name="哪些效果算作属性">
    <p>
      <strong>移动速度</strong>算作属性。<GuideHeroName slug="alsa" />和<GuideHeroName
        slug="alna"
      />造成的降低，会被<GuideHeroName slug="indris" />和<GuideHeroName
        slug="eryndor"
      />这类对属性降低作出反应的技能计入。
    </p>
    <p>
      <strong>普通攻击距离</strong>算作属性。<GuideHeroName
        slug="aliceth"
      />提供的提升（例如让<GuideHeroName
        slug="mirael"
      />的攻击距离从3格变为5格）可以被<GuideHeroName slug="indris" />消除；<GuideHeroName
        slug="rolan"
      />提供的属性降低免疫则能挡住<GuideHeroName slug="alna" />造成的降低。
    </p>
    <p>
      <strong>受击回能</strong>算作属性。<GuideHeroName
        slug="viperian"
      />造成的降低会被<GuideHeroName slug="indris" />计入。
    </p>
    <p>
      <strong>闪避率</strong>算作属性。属性增益被<GuideHeroName
        slug="indris"
      />封禁的英雄无法获得<GuideHeroName slug="lorsan" />提供的增益。
    </p>
    <p>
      <strong>不算属性：</strong
      >统率与威压、造成伤害或受到伤害的变化、直接获得或失去能量，以及更长的击飞时间。例如，<GuideHeroName
        slug="indris"
      />无法消除<GuideHeroName slug="tilaya" />的减伤效果。
    </p>
    <p>
      <strong>可能算作属性</strong>，但尚未逐一测试：回能效率和普通攻击落空的概率。<GuideHeroName
        slug="pandora"
      />的负面效果会触发对属性降低的反应，但究竟是两者中的哪一个尚不清楚。
    </p>
    <p>有益的效果不一定是属性增益，有害的效果也不一定是属性降低。</p>
  </SkillRule>
</template>
