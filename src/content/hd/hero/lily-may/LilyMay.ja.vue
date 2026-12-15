<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="lily-may" slot-key="ex" name="雨の恵み">
    <p>
      装備の効果は各英雄が最初に行動する順番で発動し、霊器の効果は全員の最初の行動が終わった後に発動します。どちらも戦闘開始時の「疾雨の舞」より先に発動するため、その非永続バフで「疾雨の舞」を強化できます。後方1マスの味方が装着した<DuelItemName
        name="voice-of-sacrifice"
      />も、前方1マスの味方が装着した<DuelItemName
        name="pioneers-choice"
      />も間に合います。近くの味方が装着した<DuelItemName
        name="messenger-boots"
      />の速度バフでもメイは成長し、<DuelItemName
        name="fortune-touch"
      />がLv.2以上で体験カードの英雄1体ごとに付与する速度バフでも同様です。
    </p>
    <p>
      <DuelItemName
        name="deers-blessing"
      />は、装着者がメイのHPを回復するかシールドを付与した時に速度バフを付与するため、間に合うかどうかは装着者によって変わります。<GuideHeroName
        slug="antandra"
      />なら間に合います。<GuideHeroName slug="velara" />、<GuideHeroName
        slug="ludovic"
      />、<GuideHeroName slug="thador" />、<GuideHeroName
        slug="solise"
      />では間に合いません。<GuideHeroName
        slug="solise"
      />のバフは「疾雨の舞」の途中で付与されるため、確定ダメージが追加されるのは残りの攻撃だけです。
    </p>
    <p>
      <DuelItemName
        name="mask-of-fury"
      />はメイの攻撃力を2倍にするため、戦闘開始時の強化された「疾雨の舞」の威力が大幅に上がります。
    </p>
  </DuelSkillPart>
</template>
