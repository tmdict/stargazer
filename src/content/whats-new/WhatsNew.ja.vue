<script setup lang="ts">
import HelpDuelPicture from '@/components/help/HelpDuelPicture.vue'
import HelpShopPicture from '@/components/help/HelpShopPicture.vue'
import LinkHeading from '@/components/ui/LinkHeading.vue'
import RunePicture from '@/components/ui/RunePicture.vue'
import WhatsNewBuffTilesPicture from '@/components/whats-new/WhatsNewBuffTilesPicture.vue'
import WhatsNewCharmsPicture from '@/components/whats-new/WhatsNewCharmsPicture.vue'
import WhatsNewDamagePicture from '@/components/whats-new/WhatsNewDamagePicture.vue'
import WhatsNewFactionsPicture from '@/components/whats-new/WhatsNewFactionsPicture.vue'
import WhatsNewGlossaryPicture from '@/components/whats-new/WhatsNewGlossaryPicture.vue'
import { whatsNewEditionDate } from '@/composables/useWhatsNew'
import {
  guidePath,
  HD_SHOP_PATH,
  HD_SHOP_PROBABILITY_PATH,
  TOTO_DISCORD_URL,
  TOTO_SITE_URL,
} from '@/lib/guide'
import { pvpReportHref } from '@/lib/pvp/summary'
import { SITE_HOST } from '@/lib/site'

const editionDate = whatsNewEditionDate('ja')
</script>

<template>
  <article>
    <h1>更新情報 · {{ editionDate }}</h1>

    <section class="whats-new-entry">
      <h2>Stargazer × Honor Duel Labコラボ</h2>
      <p>
        StargazerはTotoさんの<a :href="TOTO_SITE_URL" target="_blank" rel="noopener noreferrer"
          >Honor Duel Lab</a
        >と提携し、Honor Duel
        Labのグローリーマッチ向けツールとガイドをStargazerでも公開していきます。今後数か月にわたり、グローリーマッチの新機能や、PvP全般の仕組みを解説するガイドを順次追加していく予定です。どうぞご期待ください。グローリーマッチについて語り合ったり、今後の予定をチェックしたりしたい方は、ぜひ<a
          :href="TOTO_DISCORD_URL"
          target="_blank"
          rel="noopener noreferrer"
          >TotoさんのDiscord</a
        >にご参加ください。
      </p>
      <p>まずは、第1弾となる機能をご紹介します。</p>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading :to="HD_SHOP_PATH">グローリーマッチのショップ計算機</LinkHeading>
      <RunePicture><HelpShopPicture /></RunePicture>
      <p>
        グローリーマッチのショップに今表示されている商品と、欲しい英雄や装備を入力してください。今ラウンド中に目標を達成できる確率が最も高い一手と、栄誉勲章の消費が最も少ない一手を表示します。今ラウンドは切り上げたほうがよい場合は、その旨も表示します。
      </p>
    </section>

    <section class="whats-new-entry">
      <h2>グローリーマッチの盤面</h2>
      <RunePicture><HelpDuelPicture /></RunePicture>
      <p>
        「アリーナ」ページに、専用の盤面を備えた「<b>グローリーマッチ</b>」タブが加わりました。英雄や体験ユニットを配置して、ランクと装備を設定し、各サイドに霊器を1つずつセットできます。霊器の横には、そのサイドの同勢力バフが表示されます。
      </p>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading :to="HD_SHOP_PROBABILITY_PATH"
        >グローリーマッチのショップでの出現確率</LinkHeading
      >
      <p>
        ショップの確率のしくみを解説するガイドです。カードや英雄の出現確率、平均で必要になる更新回数と栄誉勲章の数、パックの購入やロックが有効な場面を取り上げています。
      </p>
    </section>

    <section class="whats-new-entry">
      <h2>新しいガイド</h2>
      <div class="whats-new-guides">
        <div class="link-area">
          <LinkHeading sub :to="guidePath('factions')">同勢力バフ</LinkHeading>
          <RunePicture><WhatsNewFactionsPicture /></RunePicture>
          <p>
            同勢力の英雄をそろえたチームが得る攻撃力とHPの上昇量や、勢力相性によるダメージの増減をまとめています。
          </p>
        </div>
        <div class="link-area">
          <LinkHeading sub :to="guidePath('damage')">ダメージの種類</LinkHeading>
          <RunePicture><WhatsNewDamagePicture /></RunePicture>
          <p>
            物理ダメージ、魔法ダメージ、確定ダメージ、HP流失の違いを解説しています。スキルテキストでの見分け方と、それぞれを増やす効果や防ぐ効果がわかります。
          </p>
        </div>
        <div class="link-area">
          <LinkHeading sub :to="guidePath('glossary')">用語集</LinkHeading>
          <RunePicture><WhatsNewGlossaryPicture /></RunePicture>
          <p>
            スキルテキストに登場するステータスや状態などの用語を、1つずつ解説しています。用語を検索したり、グループごとの一覧に移動したりできます。
          </p>
        </div>
      </div>
    </section>

    <section class="whats-new-entry">
      <h2>魔法アクセ</h2>
      <RunePicture><WhatsNewCharmsPicture /></RunePicture>
      <p>
        「<b>シーズン</b>」タブに、今シーズンの魔法アクセとミシック魔法アクセのルーンを、それぞれ使用できる英雄とあわせて掲載しています。
      </p>
    </section>

    <section class="whats-new-entry">
      <h2>バフマス</h2>
      <RunePicture><WhatsNewBuffTilesPicture /></RunePicture>
      <p>
        「<b>盤面情報</b>」をオンにすると、頂上リーグとギルド対決のマップにバフマスが表示されます<span
          class="help-mouse"
          >。バフマスにマウスカーソルを合わせると、バフの内容を確認できます</span
        >。
      </p>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading :href="pvpReportHref(8, 'ja')">シーズン8のPvPレポート</LinkHeading>
      <p>第2回頂上リーグのデータをレポートに追加しました。</p>
    </section>

    <section class="whats-new-entry">
      <h2>新しいアドレス</h2>
      <p>
        Stargazerは<b>{{ SITE_HOST }}</b
        >に移転しました。以前のアドレスへのリンクからも、引き続きこのサイトにアクセスできます。
      </p>
    </section>
  </article>
</template>
