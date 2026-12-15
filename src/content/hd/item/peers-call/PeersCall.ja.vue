<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    装着者が戦闘開始直後の猛攻を耐えきれるようになります。<GuideHeroName
      slug="perseus"
    />や<GuideHeroName slug="cyran" />を軸にした、最初の猛攻が終わると失速するチームに有効です。
  </p>
  <p>
    隣接する味方が撃破されると無敵が解除されるため、装着者の隣に打たれ弱い英雄を置かないようにしましょう。この装備の装着者同士を隣り合わせるか、<DuelItemName
      name="bygone-cloak"
    />の装着者の隣、または<GuideHeroName slug="zorya" />や<GuideHeroName
      slug="scarlita"
    />のように選択不可状態になる英雄の隣に配置しましょう。
  </p>
  <p>
    <DuelItemName name="celestial-call" />または<DuelItemName
      name="abyssal-whispers"
    />で召喚された英雄は、召喚元の英雄に隣接しているものとして扱われます。上の方法で召喚元の英雄を守れば、召喚された英雄も守れます。
  </p>
  <p>
    防衛側の<GuideHeroName
      slug="nara"
    />は、攻撃側の装備の効果が発動した後に引き寄せる対象を決めるため、装着者を対象から外してほかの英雄を引き寄せます。攻撃側にいる場合は、攻撃側のチーム全員が防衛側のチームより先に行動するため、対象を変えることはありません。
  </p>
</template>
