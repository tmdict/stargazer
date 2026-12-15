<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="indris" slot-key="skill2" name="洞察の矢">
    <p>通常攻撃で放つ3本の矢は、装備や霊器によって数え方が異なります。</p>
    <p>
      <DuelItemName
        name="astral-rain"
      />では、通常攻撃1回が与ダメージ3回分として数えられます。そのため、インドラは<GuideHeroName
        slug="perseus"
      />の約3倍の速さで発動に必要な回数に達します。<DuelItemName
        name="mindful-bow"
      />を装着しても、数えられる回数は増えません。
    </p>
    <p>
      SPについては、通常攻撃1回が2回分として数えられ、<DuelItemName
        name="eclipsed-bow"
      />で矢が5本になっても変わりません。
    </p>
    <p><DuelItemName name="self-devourer" />の追加ダメージは、矢1本ごとに発生します。</p>
    <p>
      <DuelItemName
        name="vine-hammer"
      />は、一度に放つ矢をまとめて通常攻撃1回として数えます。追加ダメージは5回目の通常攻撃で発生し、<DuelItemName
        name="eclipsed-bow"
      />があっても変わりません。<DuelItemName
        name="astral-rain"
      />と数え方が異なる理由はわかっていません。
    </p>
    <p>
      そのため、インドラは<DuelItemName
        name="astral-rain"
      />の発動に必要な回数を素早く稼げるうえ、<DuelItemName
        name="breeze-rider"
      />にも多くのSPを供給できます。
    </p>
  </DuelSkillPart>
</template>
