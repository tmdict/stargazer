<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import { gridStyles } from './HymnOfSacrifice.data'
</script>

<template>
  <p>
    「犠牲者」は即撃破されます。これはダメージでもHP流失でもありません。<DuelItemName
      name="hunting-armor"
    />、<DuelItemName name="bygone-cloak" />、<DuelItemName
      name="survivor"
    />では防げず、<DuelItemName name="peers-call" />や<DuelItemName
      name="reclusive-sage"
    />による選択不可状態でも防げません。英雄のスキルと装備の効果は霊器より先に発動するため、「犠牲者」のスキルや装備のうち、撃破される前や撃破された時に発動するものは、そのまま効果を発揮します。
  </p>
  <p>
    「犠牲者」になっても発動するスキルは次のとおりです。<GuideHeroName
      slug="eironn"
    />は戦闘開始時の必殺技を発動します。<GuideHeroName
      slug="mikola"
    />の「栄光舞台」は残ります。<GuideHeroName
      slug="thador"
    />は後方1マスの英雄にSPを与えます。<GuideHeroName slug="lily-may" />は、敵の<GuideHeroName
      slug="eironn"
    />が戦闘開始時に発動する必殺技を中断させます。<GuideHeroName
      slug="perseus"
    />は範囲バフを付与します。このバフだけで、戦闘開始時の「疾雨の舞」と<GuideHeroName
      slug="silven"
    />の強化には十分です。体験カードのペルセウスであれば、さらにスーパーアーマー状態になり、確定ダメージも与えます。<GuideHeroName
      slug="valka"
    />は攻撃速度バフを付与します。<GuideHeroName
      slug="cyran"
    />は敵の霊器を封印します。<GuideHeroName
      slug="nerion"
    />は戦闘開始時の対象に「水難」マークを付与します。<GuideHeroName
      slug="peggy"
    />は「王家の衛兵」を召喚します。<GuideHeroName
      slug="kordan"
    />は、マップⅤで敵の隣に配置された場合に限り、戦闘開始時の必殺技を発動して狩猟場を残します。
  </p>
  <p>
    「犠牲者」が装着していても効果がある装備は次のとおりです。後方の味方に効果があるもの：<DuelItemName
      name="silent-helmet"
    />、<DuelItemName name="gale-glorifier" />、<DuelItemName name="instructor" />、<DuelItemName
      name="blossom-light"
    />、<DuelItemName name="ancestral-blessing" />、<DuelItemName
      name="instruction-medal"
    />、<DuelItemName name="pioneers-choice" />。撃破された時に発動するもの：<DuelItemName
      name="frost-emblem"
    />、<DuelItemName name="violet-horn" />、<DuelItemName
      name="heroic-spirit"
    />。チーム全体に効果があるもの：<DuelItemName name="decaying-ring" />、<DuelItemName
      name="grandmaster-crown"
    />、<DuelItemName name="grandmaster-emblem" />、<DuelItemName name="concealer" />。
  </p>
  <p>
    ほかの味方は「犠牲者」の基本ステータスの20%分を得るため、「犠牲者」の基本ステータスを上げる装備があれば、得られる量も増えます。該当する装備は、<DuelItemName
      name="mask-of-fury"
    />、<DuelItemName name="night-raven" />、<DuelItemName name="sword-of-justice" />、<DuelItemName
      name="peers-call"
    />、<DuelItemName name="grandmaster-crown" />です。
  </p>
  <p>
    戦闘に戻ってくる英雄もいます。<GuideHeroName
      slug="saida"
    />は「心食いの核」を1個消費して復活します。<GuideHeroName
      slug="athalia"
    />は聖なるランスの姿でフィールドに残ります。<GuideHeroName
      slug="berial"
    />は10秒間影に潜み、その間に敵が撃破されると復活します。<GuideHeroName
      slug="talene"
    />は復活します。<GuideHeroName slug="thoran" />の挙動は未確認です。
  </p>
  <p>
    <GuideHeroName
      slug="shadewing"
    />は、覚醒の力の対象になった味方からHPを10%奪います。「犠牲者」を対象にすれば、どのみち失われるHPをデゼルのバフに変えられます。
  </p>
  <p>
    マップⅤでは、両サイドのマスが隣り合うことがあります。最も前にいる敵の<GuideHeroName
      slug="kordan"
    />の前方1マスに「犠牲者」を配置すると、戦闘開始時の必殺技を「犠牲者」に使わせることができます。
  </p>
  <GridSnippet :grid-style="gridStyles.mapV" />
  <p>
    敵の「犠牲者」が敵自身の「犠牲の賛歌」で撃破された場合も、敵の撃破として扱われるため、<DuelItemName
      name="inspiring-horn"
    />などの効果が発動することがあります。味方の「犠牲者」が撃破されても、味方側では敵の撃破として数えられません。<GuideHeroName
      slug="silvina"
    />が「犠牲者」をマークしている場合、「犠牲者」の撃破によって恐怖が発動することがあるため、「犠牲者」は味方から離して配置しましょう。ただし、マークされるのは主に後列なので、「犠牲者」が必ず対象になるわけではありません。
  </p>
  <p>
    この霊器のトドメを無効化する効果は、<DuelItemName name="hunting-armor" />や<DuelItemName
      name="survivor"
    />と重複します。<GuideHeroName
      slug="brutus"
    />の場合、発動順は自身の「不屈の精神」、次に<DuelItemName name="hunting-armor" />と<DuelItemName
      name="survivor"
    />、最後に「犠牲の賛歌」です。
  </p>
</template>
