<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="silvina" slot-key="skill2" name="イニシアチブ">
    <p>敵のシルヴィナの「イニシアチブ」には、次のような対策があります。</p>
    <ul>
      <li>
        <GuideHeroName slug="brutus" />で受けるか、<DuelItemName
          name="hunting-armor"
        />を装着した英雄で受けます。または、<GuideHeroName slug="thador" />や<GuideHeroName
          slug="pang"
        />のような耐久力の高い英雄に攻撃を誘導します。
      </li>
      <li>
        速度が同じ場合は攻撃側のシルヴィナが先に攻撃するため、敵のシルヴィナに備えて、こちらもシルヴィナのカードを残しておくと役立つことがあります。<DuelItemName
          name="mask-of-fury"
        />の装着や、霊器による速度バフで、この順番が逆転することもあります。
      </li>
      <li>
        <GuideHeroName slug="eironn" />の「轟く暴風」、<DuelItemName
          name="lethal-elixir"
        />の効果を受けた<GuideHeroName slug="smokey-meerky" />、または<DuelItemName
          name="hymn-of-sacrifice"
        />Lv.2のスタンで攻撃を中断させます。
      </li>
    </ul>
  </DuelSkillPart>
</template>
