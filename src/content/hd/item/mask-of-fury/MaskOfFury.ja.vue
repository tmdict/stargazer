<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <DuelItemName
      name="deadly-storm"
    />と比べると、1回の攻撃あたりのダメージはどんな場合でもこの仮面のほうが高くなります。長期戦では、攻撃する側の攻撃力が対象の防御を上回るか同程度なら<DuelItemName
      name="deadly-storm"
    />のほうが与えるダメージは多くなり、防御が攻撃力を大きく上回るなら仮面のほうが多くなります。これは仮定したダメージ計算式による試算で、SPとスキルの発動頻度は考慮していません。
  </p>
  <p>
    仮面を装着すると、攻撃力上昇と速度減少の2つのアイコンが表示されます。装備の効果が発動するより前にスーパーアーマー状態になっている英雄には、速度のアイコンが表示されません。該当するのは<GuideHeroName
      slug="pang"
    />、<GuideHeroName slug="cyran" />、<GuideHeroName slug="lily-may" />、<GuideHeroName
      slug="damian"
    />、<GuideHeroName slug="ravion" />と、<GuideHeroName
      slug="thador"
    />から得たSPで戦闘開始時に必殺技を発動する<GuideHeroName
      slug="shakir"
    />です。一方、霊器によってスーパーアーマー状態になる英雄には、速度のアイコンが表示されます。霊器は装備より後に効果が発動するためです。<DuelItemName
      name="bloodlust-cleaver"
    />の効果を受けた<GuideHeroName slug="brutus" />、<DuelItemName
      name="lethal-elixir"
    />の効果を受けた<GuideHeroName slug="smokey-meerky" />、<DuelItemName
      name="proud-greaves"
    />の効果を受けた後方の英雄がその例です。<DuelItemName
      name="verdant-shoot"
    />がある場合、<GuideHeroName
      slug="pang"
    />はスーパーアーマー状態が終わったように見えた後も、速度のアイコンが表示されないことがあります。理由は未確認です。
  </p>
  <p>
    アイコンが表示されなくても、デメリットがなくなったわけではありません。仮面を装着した<GuideHeroName
      slug="lily-may"
    />は、装着していないときより明らかに攻撃が遅くなります。<GuideHeroName
      slug="bonnie"
    />で検証したところ、アイコンがあるときとないときで攻撃の速さは同じでした。仮面の赤いオーラも変わらず表示されます。オーラとアイコンは別々の表示です。<DuelItemName
      name="misery-lamp"
    />がある場合のミスター・カーライルも同様に、ステータス上昇のエフェクトは出ているのに、そのアイコンが表示されないことがあります。
  </p>
</template>
