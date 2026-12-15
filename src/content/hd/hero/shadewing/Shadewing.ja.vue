<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="shadewing" slot-key="skill3" name="侵食の呪詛">
    <p>
      <DuelItemName name="illusion-censer" />によるHP流失と、<DuelItemName
        name="bone-amulet"
      />の「燃焼」によるダメージは、呪詛値に加算されます。<DuelItemName
        name="witchfire-bone"
      />、<DuelItemName name="crimson-gem" />、<DuelItemName name="lethal-elixir" />、<DuelItemName
        name="bloodlust-cleaver"
      />、<DuelItemName name="dead-tide-sail" />のダメージは加算されません。
    </p>
    <p>
      <DuelItemName
        name="bone-amulet"
      />の装着者は、スキルと通常攻撃のたびに「燃焼」を付与するため、呪詛値が早くたまります。複数の装着者が同じ敵を攻撃しても、効果は重複しません。与ダメージの多い英雄に装着させるのがおすすめです。
    </p>
    <p>
      呪詛炸裂のダメージの上限は、デゼルの攻撃力で決まります。<DuelItemName
        name="mask-of-fury"
      />は上限を引き上げ、<DuelItemName name="abyssal-mask" />と<DuelItemName
        name="abyssal-bell"
      />はダメージそのものを引き上げます。ダメージが上限に届いていない場合は、上限だけを引き上げてもあまり効果がありません。
    </p>
    <p>
      英雄が呪詛を免れるのは、<DuelItemName name="peers-call" />または<DuelItemName
        name="reclusive-sage"
      />による無敵状態が続いている間にデゼルが撃破された場合だけです。
    </p>
  </DuelSkillPart>
  <DuelSkillPart hero="shadewing" slot-key="awakening" name="覚醒の力">
    <p>
      戦闘開始時に味方のHPが減らないようにする装備は、デゼルのバフ獲得も妨げます。前方1マスの味方が<DuelItemName
        name="peers-call"
      />、<DuelItemName name="reclusive-sage" />、<DuelItemName
        name="bygone-cloak"
      />のいずれかを装着していると、デゼルは何も得られません。
    </p>
    <p>
      味方の霊器が<DuelItemName name="lethal-elixir" />、<DuelItemName
        name="rustport-anchor"
      />、<DuelItemName name="hymn-of-sacrifice" />のいずれかの場合は、バフを問題なく得られます。
    </p>
  </DuelSkillPart>
</template>
