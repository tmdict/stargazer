<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <GuideHeroName slug="brutus" />の「不屈の精神」、<DuelItemName
      name="hunting-armor"
    />、そしてこの霊器は、いずれもトドメを1回無効化します。最初に発動するのは「不屈の精神」です。<DuelItemName
      name="hunting-armor"
    />とこの霊器の両方がある場合は鎧だけが発動し、霊器が発動したという表示は出ません。そのため、この2つを併用するメリットはほとんどありません。
  </p>
  <p>
    ミシックランクの英雄なら、この霊器のほうが鎧よりも長く守ってくれます。ミシック未満の英雄では、霊器のレベルを上げると加わるSP回復のほうが役に立つこともあります。
  </p>
  <p>
    一方、<DuelItemName name="survivor" />はこの霊器と重複します。<DuelItemName
      name="survivor"
    />を装着した<GuideHeroName slug="brutus" />の場合は、「不屈の精神」、<DuelItemName
      name="survivor"
    />、この霊器の順に発動します。
  </p>
  <p>
    この霊器は通常の霊器よりも早く効果が発動するため、<GuideHeroName
      slug="nerion"
    />が戦闘開始時に付与する「水難」マークによるトドメも無効化できます。<GuideHeroName
      slug="cyran"
    />による霊器の封印でも、この効果は止められません。
  </p>
</template>
