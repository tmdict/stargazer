<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import { gridStyles } from './HymnOfSacrifice.data'
</script>

<template>
  <p>
    “牺牲者”是被直接击败的，这既不是伤害也不是生命流失。<DuelItemName
      name="hunting-armor"
    />、<DuelItemName name="bygone-cloak" />和<DuelItemName
      name="survivor"
    />都无法阻止，<DuelItemName name="peers-call" />或<DuelItemName
      name="reclusive-sage"
    />带来的不可选中状态也不行。英雄技能和装备效果先于灵器生效，因此“牺牲者”仍能提供在其被击败之前或被击败时触发的一切效果。
  </p>
  <p>
    仍会触发的技能：<GuideHeroName slug="eironn" />会释放开场终极技能。<GuideHeroName
      slug="mikola"
    />的擂台会保留。<GuideHeroName slug="thador" />会为身后的英雄提供能量。<GuideHeroName
      slug="lily-may"
    />会打断敌方<GuideHeroName slug="eironn" />的开场终极技能。<GuideHeroName
      slug="perseus"
    />会提供范围增益，足以让开场的“疾雨之舞”得到强化，也能增益<GuideHeroName
      slug="silven"
    />；通过体验卡上阵时，他还会进入霸体状态并造成真实伤害。<GuideHeroName
      slug="valka"
    />会提供攻击速度增益。<GuideHeroName slug="cyran" />会封印敌方灵器。<GuideHeroName
      slug="nerion"
    />会让开场目标“溺水”。<GuideHeroName slug="peggy" />会召唤卫兵。<GuideHeroName
      slug="kordan"
    />只有在地图 V 且与敌人相邻时，才能释放开场终极技能并留下斗猎围场。
  </p>
  <p>
    “牺牲者”身上仍然有效的装备。为身后友军提供增益的：<DuelItemName
      name="silent-helmet"
    />、<DuelItemName name="gale-glorifier" />、<DuelItemName name="instructor" />、<DuelItemName
      name="blossom-light"
    />、<DuelItemName name="ancestral-blessing" />、<DuelItemName
      name="instruction-medal"
    />和<DuelItemName name="pioneers-choice" />。被击败时触发的：<DuelItemName
      name="frost-emblem"
    />、<DuelItemName name="violet-horn" />和<DuelItemName
      name="heroic-spirit"
    />。作用于全队的：<DuelItemName name="decaying-ring" />、<DuelItemName
      name="grandmaster-crown"
    />、<DuelItemName name="grandmaster-emblem" />和<DuelItemName name="concealer" />。
  </p>
  <p>
    其他友军获得“牺牲者”20%的基础属性，因此提高这些属性的装备也会提高收益：<DuelItemName
      name="mask-of-fury"
    />、<DuelItemName name="night-raven" />、<DuelItemName name="sword-of-justice" />、<DuelItemName
      name="peers-call"
    />和<DuelItemName name="grandmaster-crown" />。
  </p>
  <p>
    有些英雄会重新回到战场。<GuideHeroName slug="saida" />会消耗一枚心核复活。<GuideHeroName
      slug="athalia"
    />会以骑枪形态留在场上。<GuideHeroName
      slug="berial"
    />会藏入影子10秒，期间若有敌人被击败则复活。<GuideHeroName
      slug="talene"
    />会复活。<GuideHeroName slug="thoran" />的表现尚未确认。
  </p>
  <p>
    <GuideHeroName
      slug="shadewing"
    />会从“觉醒之力”选中的友军身上吸取10%生命值。选中“牺牲者”，就能把本来会白白失去的生命值转化为他的增益。
  </p>
  <p>
    在地图 V，双方的格子可以相邻。把“牺牲者”放在敌方最靠前的<GuideHeroName
      slug="kordan"
    />面前，可以骗出他的开场终极技能。
  </p>
  <GridSnippet :grid-style="gridStyles.mapV" />
  <p>
    被对方自己的颂歌牺牲的敌人算作被击败的敌人，因此可以触发<DuelItemName
      name="inspiring-horn"
    />等效果。己方的“牺牲者”对己方而言不算击败敌人。若“牺牲者”被<GuideHeroName
      slug="silvina"
    />标记，其被击败时可能触发她的恐惧效果，因此应让“牺牲者”远离友军。她通常标记后排，所以“牺牲者”不一定是她的目标。
  </p>
  <p>
    它抵挡最后一击的效果可以与<DuelItemName name="hunting-armor" />和<DuelItemName
      name="survivor"
    />叠加。对<GuideHeroName slug="brutus" />而言，顺序是他自身的“不屈”，然后是<DuelItemName
      name="hunting-armor"
    />和<DuelItemName name="survivor" />，最后是颂歌。
  </p>
</template>
