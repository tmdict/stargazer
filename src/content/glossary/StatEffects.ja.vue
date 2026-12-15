<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import SkillRule from '@/components/skill/SkillRule.vue'
</script>

<template>
  <SkillRule name="ステータスとして扱われるもの">
    <p>
      <strong>移動速度</strong>はステータスとして扱われます。<GuideHeroName
        slug="alsa"
      />や<GuideHeroName slug="alna" />による移動速度の減少には、<GuideHeroName
        slug="indris"
      />や<GuideHeroName
        slug="eryndor"
      />のスキルのような、ステータス減少効果に反応するスキルが反応します。
    </p>
    <p>
      <strong>通常攻撃の射程</strong>はステータスとして扱われます。<GuideHeroName
        slug="aliceth"
      />による射程の増加は<GuideHeroName slug="indris" />で打ち消せます。また、<GuideHeroName
        slug="alna"
      />による射程の減少は、<GuideHeroName
        slug="rolan"
      />によるステータス減少効果の無効化で防げます。
    </p>
    <p>
      <strong>被ダメSP回復力</strong>はステータスとして扱われます。<GuideHeroName
        slug="viperian"
      />による減少は、<GuideHeroName
        slug="indris"
      />のスキルでステータス減少効果として数えられます。
    </p>
    <p>
      <strong>回避率</strong>はステータスとして扱われます。<GuideHeroName
        slug="indris"
      />にステータスバフ効果を無効化された英雄には、<GuideHeroName
        slug="lorsan"
      />のバフが効きません。
    </p>
    <p>
      <strong>ステータスとして扱われないもの：</strong
      >統率と威圧、与ダメージや被ダメージの増減、SPを直接増減させる効果、打ち上げ時の滞空時間の延長。たとえば、<GuideHeroName
        slug="indris"
      />は<GuideHeroName slug="tilaya" />の被ダメージ軽減を打ち消せません。
    </p>
    <p>
      <strong>ステータスとして扱われる可能性が高いもの</strong
      >（個別には未検証）：SP回復効率と、通常攻撃が外れる確率。<GuideHeroName
        slug="pandora"
      />のデバフには、ステータス減少効果に反応するスキルが反応しますが、この2つのどちらに反応しているのかはわかっていません。
    </p>
    <p>
      有利な効果が必ずしもステータスバフとは限らず、不利な効果が必ずしもステータス減少効果とは限りません。
    </p>
  </SkillRule>
</template>
