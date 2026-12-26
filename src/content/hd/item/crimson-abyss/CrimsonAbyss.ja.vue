<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <p>
    必殺技の発動にSPではなくHPを消費するようになるため、装着者は戦闘開始と同時に必殺技を発動し、その後もCDが終わるたびに発動します。ただし、必殺技がSPを継続的に消費する英雄では、この使い方はできません。該当するのは<GuideHeroName
      slug="velara"
    />、<GuideHeroName slug="galahad" />、<GuideHeroName slug="faramor" />、<GuideHeroName
      slug="shakir"
    />、<GuideHeroName slug="pang" />、<GuideHeroName slug="marcille" />、<GuideHeroName
      slug="senea"
    />、<GuideHeroName slug="zorya" />です。
  </p>
  <p>
    <GuideHeroName
      slug="nara"
    />もすぐには発動しません。ナーラの必殺技は、HPの低い敵がいないと発動しないためです。<GuideHeroName
      slug="alsa"
    />はすぐに発動して「バトルモード」に入りますが、その後の「ダイナミック突進」には毎回SPが必要です。
  </p>
  <p>
    装着者のHPが30%未満の場合は、必殺技を発動してもHPが1だけ残ります。この消費で撃破されることはなく、その後もCDが終わるたびに必殺技を発動し続けます。
  </p>
</template>
