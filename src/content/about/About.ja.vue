<script setup lang="ts">
import { guidePath, SL_GENERATOR_PATH } from '@/lib/guide'
import { helpPath } from '@/lib/help'
</script>

<template>
  <article>
    <h1>AFK：ジャーニーの編成・PvPサポートツール</h1>
    <p>
      Stargazerは、AFKジャーニーの編成・PvPサポートツールです。アリーナのマップ上でさまざまな編成を試したり、配置によって英雄のスキルの効果がどう変わるかを確認したりできます。配置をフレンドやギルドメンバーにシェアして、戦術を話し合うのにも役立ちます。ほかにも、次のようなことができます。
    </p>
    <ul>
      <li>
        「<RouterLink :to="SL_GENERATOR_PATH">PvP自動編成ツール</RouterLink
        >」で、手持ちの英雄からマップごとのチームを編成できます。
      </li>
      <li>
        「<RouterLink :to="guidePath('index')">PvPレポート</RouterLink
        >」で、頂上リーグの各シーズンの編成、相性、マップ別のデータを確認できます。
      </li>
      <li>
        <RouterLink to="/teams">「編成」ページ</RouterLink
        >で、手持ちを管理したり、1・3・5マップ分の編成を保存したりできます。
      </li>
      <li>
        <RouterLink to="/skills">スキルデータベース</RouterLink>で、スキル効果から英雄を探せます。
      </li>
    </ul>
    <p>
      各機能について詳しくは、「<RouterLink :to="helpPath('ja')">Stargazerの使い方</RouterLink
      >」をご覧ください。
    </p>

    <h2>リンクとクレジット</h2>
    <ul>
      <li>
        <a href="https://www.yaphalla.com/">Yaphalla</a
        >：配置作成ツール、優先度リスト作成ツール、データベース。
      </li>
      <li>
        <a href="https://www.prydwen.gg/afk-journey/">Prydwen</a>：AFKJのデータベースとガイド。
      </li>
      <li>
        英雄に関する情報の提供や、複数のスキルの仕様の検証にご協力いただいた、YaphallaやToto's Honor
        Duel ArchiveをはじめとするAFKJコミュニティの皆さまに感謝します。
      </li>
      <li>
        画像などの素材は、Yaphalla、<a
          href="https://drive.google.com/drive/folders/1rDfDEFJWSASMfCDAuBosoyocN7UZZPoe"
          >AFKJ UGC Asset Library</a
        >、<a href="https://afk-journey.fandom.com/wiki/AFK_Journey_Wiki">AFK Journey Wiki</a
        >のものを使用させていただいています。
      </li>
    </ul>
  </article>
</template>
