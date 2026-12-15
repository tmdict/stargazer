<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    召喚された英雄は戦闘開始から少し遅れて登場するため、それより前に対象を決める効果には選ばれません。<GuideHeroName
      slug="ravion"
    />の任務カードは配られず、召喚元の英雄が装着している<DuelItemName
      name="peers-call"
    />も、召喚された英雄を数に入れません。
  </p>
  <p>
    召喚された英雄は、召喚元の英雄の隣接マスに現れます。隣接マスがすべて埋まっている場合は召喚元の英雄と同じマスに現れ、召喚元の英雄は少し遅れて別の場所へ移動させられます。召喚される位置は召喚元の英雄がいる位置で決まるため、「疾雨の舞」で<GuideHeroName
      slug="lily-may"
    />が移動した後や、<DuelItemName
      name="concealer"
    />で装着者が移動した後には、敵サイドに現れることがあります。
  </p>
  <p>
    召喚された英雄は、<DuelItemName
      name="grandmaster-crown"
    />のように英雄を対象とする装備や霊器の効果を受けられます。<DuelItemName
      name="peers-call"
    />の装着者の隣に現れた場合は、その効果も受けられます。召喚された英雄を撃破しても、<DuelItemName
      name="inspiring-horn"
    />は発動しません。戦闘開始時に出撃していた英雄ではないためです。
  </p>
  <p>
    <DuelItemName
      name="bell-of-valor"
    />のように装着者の前方1マスにいる味方にバフを付与する装備は、2体が同じマスに重なっていても、召喚元の英雄だけにバフを付与し、召喚された英雄には付与しません。装着者の隣に味方がいないことを条件とする<DuelItemName
      name="concealer"
    />と<DuelItemName
      name="night-raven"
    />は、召喚より先に効果が発動するため、召喚元の英雄については通常どおり機能します。召喚された英雄自身がこの条件を満たすことはありません。
  </p>
  <p>
    時間切れになった戦闘の勝敗が生存している英雄の数で決まる場合、召喚された英雄は数に含まれません。
  </p>
  <p>
    召喚される英雄は、セレスチアルまたはカタストロフのすべての英雄から選ばれます。<GuideHeroName
      slug="rolan"
    />のように、このモードでは出撃させられない英雄も含まれます。
  </p>
</template>
