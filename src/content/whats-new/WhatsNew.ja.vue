<script setup lang="ts">
import LinkHeading from '@/components/ui/LinkHeading.vue'
import RunePicture from '@/components/ui/RunePicture.vue'
import WhatsNewDrivePicture from '@/components/whats-new/WhatsNewDrivePicture.vue'
import WhatsNewInteractionsPicture from '@/components/whats-new/WhatsNewInteractionsPicture.vue'
import WhatsNewNotePicture from '@/components/whats-new/WhatsNewNotePicture.vue'
import WhatsNewSkillPagePicture from '@/components/whats-new/WhatsNewSkillPagePicture.vue'
import { whatsNewEditionDate } from '@/composables/useWhatsNew'
import { HD_INTERACTIONS_PATH, TOTO_SITE_URL } from '@/lib/guide'
import { skillPath } from '@/lib/skillPath'
import { curatedHeroName } from '@/utils/skillLabels'

const editionDate = whatsNewEditionDate('ja')
</script>

<template>
  <article>
    <h1>更新情報 · {{ editionDate }}</h1>

    <section class="whats-new-entry">
      <h2>日本語に対応しました</h2>
      <p>
        Stargazerが日本語で利用できるようになりました。言語は、画面上部の言語メニューからいつでも切り替えられます。
      </p>
    </section>

    <section class="whats-new-entry">
      <h2>Google Driveとの同期</h2>
      <RunePicture><WhatsNewDrivePicture /></RunePicture>
      <p>
        「編成」ページで「<b>データ</b>」を押し、開いた画面で「<b>Google Driveに接続</b
        >」を選んでください。接続後は、同じ画面の「<b>今すぐ同期</b>」を押すたびに、保存した編成と手持ちリストをご自身のDriveにバックアップし、ほかの端末での変更を取り込みます。
      </p>
      <p>
        画面上部のヘルプメニューと各ページの下部にある「<b>データ</b>」では、保存したデータをまとめて管理できます。バックアップファイルのエクスポートとインポート、Google
        Driveへの接続、このブラウザに保存された内容の削除が行えます。
      </p>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading to="/skills">スキルページ</LinkHeading>
      <RunePicture><WhatsNewSkillPagePicture /></RunePicture>
      <p>
        スキルページを全面的にリニューアルしました。広い画面でより読みやすくなり、「<b>英雄</b>」タブから別の英雄にもすばやく切り替えられます。
      </p>
    </section>

    <section class="whats-new-entry">
      <h2>新しいスキル解説</h2>
      <p>
        Totoさんの<a :href="TOTO_SITE_URL" target="_blank" rel="noopener noreferrer"
          >Honor Duel Lab</a
        >とのコラボの一環として、英雄24体に新しいスキル解説を34件追加しました。解説で取り上げている仕様は、すべてTotoさんが実際に検証しています。その一部をご紹介します。
      </p>
      <div class="whats-new-guides">
        <div class="link-area">
          <LinkHeading sub :to="skillPath('ja', 'peggy')">
            {{ curatedHeroName('peggy', 'ja') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="peggy" /></RunePicture>
          <p>
            「王家の衛兵」が出現するマスと、衛兵に敵の前列を引きつけたり、衛兵に壁を越えさせたりする配置を解説しています。
          </p>
        </div>
        <div class="link-area">
          <LinkHeading sub :to="skillPath('ja', 'thane')">
            {{ curatedHeroName('thane', 'ja') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="thane" /></RunePicture>
          <p>手合わせをする相手とその順番、相手の隣のどのマスに着地するかを解説しています。</p>
        </div>
        <div class="link-area">
          <LinkHeading sub :to="skillPath('ja', 'evie')">
            {{ curatedHeroName('evie', 'ja') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="evie" /></RunePicture>
          <p>
            戦闘開始時に情報収集を行うマス、残りの敵を調べる順番、羽根ペンが追随する味方を解説しています。
          </p>
        </div>
      </div>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading :to="HD_INTERACTIONS_PATH">グローリーマッチの仕様まとめ</LinkHeading>
      <RunePicture><WhatsNewInteractionsPicture /></RunePicture>
      <p>
        グローリーマッチ独自のルールのもとで、英雄のスキル、装備、霊器がどのように働くかをまとめています。各英雄のスキルページから、その英雄の項目に移動できます。Totoさんが作成しました。
      </p>
    </section>
  </article>
</template>
