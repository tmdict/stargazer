<script setup lang="ts">
import SlIcon from '@/components/guide/sl/SlIcon.vue'
import HelpBasicsPicture from '@/components/help/HelpBasicsPicture.vue'
import HelpDuelPicture from '@/components/help/HelpDuelPicture.vue'
import HelpGenerateButton from '@/components/help/HelpGenerateButton.vue'
import HelpGeneratorPicture from '@/components/help/HelpGeneratorPicture.vue'
import HelpImportPicture from '@/components/help/HelpImportPicture.vue'
import HelpMapsPicture from '@/components/help/HelpMapsPicture.vue'
import HelpModeSwitch from '@/components/help/HelpModeSwitch.vue'
import HelpRostersPicture from '@/components/help/HelpRostersPicture.vue'
import HelpShopPicture from '@/components/help/HelpShopPicture.vue'
import HelpTeamsPicture from '@/components/help/HelpTeamsPicture.vue'
import HelpToggle from '@/components/help/HelpToggle.vue'
import HelpWwwPicture from '@/components/help/HelpWwwPicture.vue'
import IconArrowUpRight from '@/components/ui/IconArrowUpRight.vue'
import IconBell from '@/components/ui/IconBell.vue'
import IconChevronRight from '@/components/ui/IconChevronRight.vue'
import IconDownload from '@/components/ui/IconDownload.vue'
import IconFilter from '@/components/ui/IconFilter.vue'
import IconGlobe from '@/components/ui/IconGlobe.vue'
import IconHelp from '@/components/ui/IconHelp.vue'
import IconImage from '@/components/ui/IconImage.vue'
import IconImagePlus from '@/components/ui/IconImagePlus.vue'
import IconLink from '@/components/ui/IconLink.vue'
import IconMore from '@/components/ui/IconMore.vue'
import IconSave from '@/components/ui/IconSave.vue'
import IconSearch from '@/components/ui/IconSearch.vue'
import IconSwap from '@/components/ui/IconSwap.vue'
import IconTiles from '@/components/ui/IconTiles.vue'
import IconTrash from '@/components/ui/IconTrash.vue'
import UpgradeDock from '@/components/ui/UpgradeDock.vue'
import UpgradeIcon from '@/components/ui/UpgradeIcon.vue'
import UpgradeLayerChips from '@/components/ui/UpgradeLayerChips.vue'
import UpgradePill from '@/components/ui/UpgradePill.vue'
import { useContactForm } from '@/composables/useContactForm'
import { ATTR_PARAGON } from '@/lib/characters/attributes'
import {
  guidePath,
  HD_SHOP_PATH,
  HD_SHOP_PROBABILITY_PATH,
  SL_GENERATOR_PATH,
  WWW_PATH,
} from '@/lib/guide'

const { open: openContact } = useContactForm()

const SKILL = {
  hero: 'frieren',
  heroName: 'フリーレン',
  title: '必殺技：一般攻撃魔法',
  meta: 'CD：0 · 初回CD：0 · スキル範囲：フィールド',
  text: '最も多くの敵を攻撃できる位置のうち、最も後ろのマスに移動し、3マスの長方形範囲内の敵に3秒間、魔法攻撃を行う。',
}
</script>

<template>
  <div class="help-top">
    <div>
      <h1 class="help-title">Stargazerの使い方</h1>
      <p class="help-intro">
        まずは基本操作から始めましょう。そのほかの機能は、必要になったときにこの下の説明をご覧ください。
      </p>
    </div>
    <HelpModeSwitch mouse="マウス" touch="タッチ" />
  </div>

  <section id="grid" class="help-sec">
    <h2>盤面の使い方</h2>
    <ol class="help-grid help-basics">
      <li>
        <HelpBasicsPicture kind="add" />
        <h3>英雄を追加</h3>
        <p class="help-mouse">
          空きマスをクリックすると、その場に英雄一覧が表示されます。英雄をクリックするか、名前を入力して候補が1体に絞られたところで
          <kbd>Enter</kbd> を押してください。カーソルは検索欄に残るので、続けて名前を入力して
          <kbd>Enter</kbd> を押せば、英雄を次々に追加できます。
        </p>
        <p class="help-touch">空きマスをタップしてから、下の英雄一覧で英雄をタップします。</p>
      </li>
      <li>
        <HelpBasicsPicture kind="move" />
        <h3>移動と入れ替え</h3>
        <p class="help-mouse">
          英雄を別のマスへドラッグします。別の英雄の上にドロップすると、2体の位置が入れ替わります。
        </p>
        <p class="help-touch">
          英雄をタップしてから、移動先のマスをタップします。別の英雄をタップすると、2体の位置が入れ替わります。
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="remove" />
        <h3>英雄を外す</h3>
        <p class="help-mouse">
          盤面上の英雄をクリックするか、英雄一覧でその英雄をもう一度クリックします。盤面に配置済みの英雄は、一覧ではグレーで表示されます。
        </p>
        <p class="help-touch">
          盤面上の英雄を2回タップするか、英雄一覧でその英雄をもう一度タップします。盤面に配置済みの英雄は、一覧ではグレーで表示されます。
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="target" />
        <h3>スキルのターゲット</h3>
        <p>
          「<b>スキル</b>」がオンのときは、各英雄がどの敵を狙うかが矢印で示され、スキル範囲がマップ上に表示されます。「スキル」のメニューでは、英雄や残響ごとに表示をオフにできます。味方全体または敵全体の表示をまとめてオフにすることもできます。薄い破線の矢印は、戦闘開始時に対象に選べないため飛ばされる英雄を指します。
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="skills" :skill="SKILL" />
        <h3>スキルを確認</h3>
        <p class="help-mouse">
          盤面または英雄一覧の英雄を右クリックします。カーソルを合わせると、勢力、職業、射程が表示されます。
        </p>
        <p class="help-touch">盤面または英雄一覧の英雄を、円がいっぱいになるまで長押しします。</p>
      </li>
      <li>
        <HelpBasicsPicture kind="mechanics" />
        <h3>スキル効果で絞り込む</h3>
        <p>
          英雄一覧の上にある「<b>スキル効果</b>」で、「<b>召喚</b>」や「<b>SP減少・回復妨害</b>」などの効果を選びます。効果によっては、さらに細かく絞り込めます。たとえば「<b>非永続バフ</b>」は「<b>開幕</b>」に絞れます。<span
            class="help-mouse"
            >「<b>+</b>」を押すと、主なスキル効果がボタンとして並びます。残りは最後のボタンから見られます。</span
          >
        </p>
      </li>
    </ol>
  </section>

  <section id="teams" class="help-sec">
    <h2>編成と保存した編成</h2>
    <div class="help-grid">
      <HelpTeamsPicture />
      <div class="help-side">
        <p class="help-lead">数戦分の編成をまとめて考え、気に入ったものを保存しておけます。</p>
        <ol class="help-steps">
          <li>
            <span
              >「<b>マップ</b>」の数を1～5から選びます。「<b>頂上リーグ</b>」「<b>殿堂アリーナ</b>」「<b>ギルド対決</b>」「<b>混沌の戦場</b>」を選ぶと、それぞれのモードのマップが読み込まれます。</span
            >
          </li>
          <li>
            <span
              >各盤面は、「アリーナ」ページと同じ要領で編成します。マップを変更するには、盤面の下にある<span
                class="help-inline-btn round neutral"
                ><IconTiles :size="12" /></span
              >を押します。<span class="help-mouse"
                >2つの盤面を入れ替えるには、<span class="help-inline-btn round"
                  ><IconSwap :size="10"
                /></span>
                を入れ替え先の盤面までドラッグします。</span
              ><span class="help-touch"
                >2つの盤面を入れ替えるには、<span class="help-inline-btn round"
                  ><IconSwap :size="10"
                /></span>
                をタップしてから、入れ替え先の盤面をタップします。「<b>もう一度タップで入れ替え</b>」と表示されたら、もう一度タップしてください。</span
              ></span
            >
          </li>
          <li>
            <span
              >「<b>保存</b>」を押すと、編成が「<b>保存済み</b>」タブに追加されます。読み込んだ編成がある場合は、その編成が更新されます。<span
                class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span>メニューの</span
              >「<b>新規保存</b>」は、別の編成としてコピーを保存します。</span
            >
          </li>
          <li>
            <span
              ><span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span>メニューの</span
              >「<b>読み込み</b>」では、保存した編成の片側だけを、盤面の味方サイドにも敵サイドにも読み込めます。</span
            >
          </li>
          <li>
            <span
              >「<b>保存済み</b>」で英雄や残響の名前を入力すると、それを使っている編成を探せます。</span
            >
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          「<b>保存済み</b>」で編成名を<span class="help-mouse">クリック</span
          ><span class="help-touch">タップ</span>すると、名前を変更できます。
        </li>
        <li>
          検索欄の下に表示される候補から英雄や残響を選ぶと、選んだものをすべて同じチームで使っている編成だけが表示されます。編成名でも検索できます。
        </li>
        <li>
          <span class="help-wide"
            ><span class="help-inline-btn"><IconImagePlus :size="13" /></span></span
          ><span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span
            >メニューの「<b>スクリーンショットをインポート</b>」</span
          >
          を押すと、スクリーンショットから試合をインポートできます。詳しくは「<a href="#import"
            >スクリーンショットからインポート</a
          >」をご覧ください。
        </li>
        <li>
          編成の保存先は、お使いのブラウザです。<span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span>メニューの</span
          >「<b>エクスポート</b>」でバックアップファイルを作成できます。
        </li>
        <li>
          画面上部の
          <span class="help-inline-btn"><IconHelp :size="13" /></span>
          にある「<b>データ</b>」では、どのページからでも保存した編成と手持ちリストをバックアップできます。
        </li>
      </ul>
    </div>
  </section>

  <section id="rosters" class="help-sec">
    <h2>手持ちリスト</h2>
    <div class="help-grid">
      <HelpRostersPicture />
      <div class="help-side">
        <p class="help-lead">
          手持ちリストは、所持している英雄とその強化レベルをまとめたリストです。リストを選ぶと、英雄一覧にはそのリストの英雄だけが表示されます。
        </p>
        <ol class="help-steps">
          <li>
            <span
              >「<b>手持ち</b>」タブを開き、<span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span>メニューの</span
              >「<b>新規</b>」を選びます。<span class="help-wide"
                >鉛筆アイコンから名前を変更できます。</span
              ><span class="help-phone"
                >名前は、同じメニューの「<b>名前変更</b>」で変更できます。</span
              ></span
            >
          </li>
          <li>
            <span class="help-mouse"
              >所持している英雄をクリックするか、複数の英雄をなぞるようにドラッグします。強化レベルは、英雄の下にある
              <UpgradeIcon kind="paragon" /> または
              <UpgradeIcon kind="refinement" /> をクリックして設定します。</span
            >
            <span class="help-touch"
              >所持している英雄をタップします。強化レベルは、英雄の下にある
              <UpgradeIcon kind="paragon" /> または
              <UpgradeIcon kind="refinement" /> をタップして設定します。</span
            >
          </li>
          <li>
            <span
              >英雄一覧の上部で手持ちリストを選びます。英雄は、リストに登録した強化レベルで盤面に配置されます。</span
            >
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          英雄一覧の上にある<span class="help-wide">ボタン</span
          ><span class="help-phone">「<b>強化</b>」メニュー</span
          >で、表示中の英雄をまとめて変更できます。一部の英雄だけを変更するには、「<b>選択</b>」を押して対象の英雄を選んでから、強化レベルを選びます。
        </li>
        <li>「<b>すべての英雄</b>」を選ぶと、すべての英雄が再び表示されます。</li>
        <li>
          手持ちリストは、お使いのブラウザに保存されます。<span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span>メニューの</span
          >「<b>エクスポート</b>」と「<b>インポート</b>」で、別の端末に移せます。
        </li>
      </ul>
    </div>
  </section>

  <section id="import" class="help-sec">
    <h2>スクリーンショットからインポート</h2>
    <div class="help-grid">
      <HelpImportPicture />
      <div class="help-side">
        <p class="help-lead">
          ゲームのスクリーンショットを使えば、英雄を1体ずつ配置しなくても、編成や手持ちリストを作成して保存できます。
        </p>
        <h3 class="help-col-h">試合</h3>
        <ol class="help-steps">
          <li>
            <span
              >「<RouterLink to="/teams">編成</RouterLink>」ページで、<span class="help-wide"
                >「<b>読み込み</b>」の隣にある
                <span class="help-inline-btn"><IconImagePlus :size="13" /></span> </span
              ><span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span
                >メニューの「<b>スクリーンショットをインポート</b>」</span
              >を押します。</span
            >
          </li>
          <li>
            <span
              >マップごとに「<b>リザルト</b>」画面のスクリーンショットを1枚ずつ追加します。両チームの英雄とその強化レベル、残響、勝敗が読み取られます。</span
            >
          </li>
          <li>
            <span
              >各英雄を実際と同じマスに配置するには、編成画面のスクリーンショットも追加します。編成画面のスクリーンショットだけでもインポートできます。その場合は、1枚につき1チームが作成されます。</span
            >
          </li>
          <li>
            <span
              >編成画面のスクリーンショットがない場合は、パソコンならリプレイの静止画で代用できます。リプレイを一時停止して撮ったスクリーンショットをマップごとに1枚ずつ追加し、各ユニットが戦闘開始時にいたマスを指定します。</span
            >
          </li>
          <li>
            <span
              >読み取り結果が不確かな箇所は先頭に表示されるので、内容を確認してから「<b>新規保存</b>」を押します。試合が新しい編成として保存されます。</span
            >
          </li>
        </ol>
      </div>
      <div class="help-below">
        <h3 class="help-col-h">手持ちリスト</h3>
        <ol class="help-steps">
          <li>
            <span
              >「<b>手持ち</b>」タブで<span class="help-wide">「<b>スクリーンショット</b>」</span
              ><span class="help-phone">
                <span class="help-inline-btn"><IconImagePlus :size="13" /></span> </span
              >を押します。</span
            >
          </li>
          <li>
            <span
              >「<b>英雄ホール</b>」で撮影した英雄のスクリーンショットを追加します。何枚撮ってもかまいませんが、どの英雄も少なくとも1枚にはカード全体が写るようにしてください。</span
            >
          </li>
          <li>
            <span
              >読み取り結果が不確かな英雄を確認してから、「<b>手持ちリストを新規保存</b>」を押します。保存した手持ちリストは、そのまま選択された状態になります。</span
            >
          </li>
        </ol>
        <ul class="help-notes reading-secondary">
          <li>
            「<a href="#www">どっちが勝つ？</a
            >」でもスクリーンショットをインポートできます。こちらで使うのは、頂上リーグ決勝トーナメントの対戦情報画面です。
          </li>
          <li>インポート画面の中なら、どこにでもスクリーンショットを貼り付けられます。</li>
          <li>
            切り抜いたスクリーンショットにも、スマートフォンの画面全体を写したスクリーンショットにも対応しています。
          </li>
          <li>スクリーンショットは、幅400ピクセル以上のものをお使いください。</li>
          <li>スクリーンショットが端末の外に送信されることはありません。</li>
          <li>
            英雄の読み取り結果を修正すると、インポート機能がその英雄の情報をこの端末に記憶します。読み取り結果の確認欄の下にあるリセット用のリンクから、学習した内容を消去できます。
          </li>
          <li>試合画面の読み取りは、ゲームの表示言語が英語の場合のみ動作を確認しています。</li>
        </ul>
      </div>
    </div>
  </section>

  <section id="maps" class="help-sec">
    <h2>マップエディター</h2>
    <div class="help-grid">
      <HelpMapsPicture />
      <div class="help-side">
        <p class="help-lead">
          既存のマップのマスを変更したり、オリジナルのマップを描いたりできます。
        </p>
        <ol class="help-steps">
          <li>
            <span
              >「アリーナ」ページで「<b>アリーナ</b>」タブの「<b>マップ</b>」リストを開き、「<b>マスを編集</b>」をオンにします。</span
            >
          </li>
          <li>
            <span
              >マスの種類を「<b>空きマス</b>」「<b>味方マス</b>」「<b>敵マス</b>」「<b>障害物</b>」「<b>破壊可能</b>」から選びます。</span
            >
          </li>
          <li>
            <span class="help-mouse"
              >マスをクリックして塗ります。マウスのボタンを押したままドラッグすると、複数のマスをまとめて塗れます。</span
            >
            <span class="help-touch">塗りたいマスを1つずつタップします。</span>
          </li>
          <li>
            <span
              >「<b>マスを編集</b>」をオフにすると、再び英雄を盤面に配置できるようになります。</span
            >
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>英雄がいるマスを塗ると、その英雄は盤面から外れます。</li>
        <li>
          「<b>塗りつぶし</b>」は、すべてのマスを選択中の種類で塗ります。「<b>クリア</b>」は、マップを元の状態に戻します。どちらを使っても、英雄はすべて盤面から外れます。
        </li>
        <li>
          バフのブラシを使うと、味方マスや敵マスにバフを設定できます。「<b>バフなし</b>」を使うと、設定したバフを取り除けます。バフのあるマスを、同時に「<b>非表示エリア</b>」にすることもできます。
        </li>
        <li>共有リンクには、編集したマップもそのまま含まれます。</li>
      </ul>
    </div>
  </section>

  <section id="generator" class="help-sec">
    <h2>PvP自動編成ツール</h2>
    <div class="help-grid">
      <HelpGeneratorPicture />
      <div class="help-side">
        <p class="help-lead">
          頂上リーグや殿堂アリーナを含む1～5マップの試合に向けて、手持ちの英雄からマップごとのチームを自動編成します。チームは、プレイヤーが記録した対戦をもとに選ばれます。
        </p>
        <ol class="help-steps">
          <li>
            <span
              >「<b>ガイド</b>」から「<RouterLink :to="SL_GENERATOR_PATH"
                >PvP自動編成ツール</RouterLink
              >」を開きます。</span
            >
          </li>
          <li>
            <span
              ><span class="help-wide"
                >「<b>手持ち</b>」の横で手持ちリストを選ぶか、「<b>スクリーンショット</b>」から新しく作成します。</span
              ><span class="help-phone"
                >ページ上部で手持ちリストを選ぶか、<span class="help-inline-btn"
                  ><IconImagePlus :size="13"
                /></span>
                から新しく作成します。</span
              >「<b>すべての英雄</b>」を選ぶと、すべての英雄を最大強化の状態で使います。</span
            >
          </li>
          <li>
            <span class="help-mouse"
              >英雄をクリックすると、追加したり外したりできます。複数の英雄をなぞるようにドラッグすることもできます。強化レベルは、英雄の下にある
              <UpgradeIcon kind="paragon" /> または
              <UpgradeIcon kind="refinement" />
              をクリックして設定します。変更内容は、その都度手持ちリストに保存されます。「<b>すべての英雄</b>」を選んでいる場合は、変更を加えると「<b>保存</b>」が表示されます。これを押すと、表示中の英雄を新しい手持ちリストとして保存できます。<span
                class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span>メニューの</span
              >「<b>エクスポート</b>」では、表示中の英雄のデータをダウンロードできます。</span
            >
            <span class="help-touch"
              >英雄をタップすると、追加したり外したりできます。強化レベルは、英雄の下にある
              <UpgradeIcon kind="paragon" /> または
              <UpgradeIcon kind="refinement" />
              をタップして設定します。変更内容は、その都度手持ちリストに保存されます。「<b>すべての英雄</b>」を選んでいる場合は、変更を加えると「<b>保存</b>」が表示されます。これを押すと、表示中の英雄を新しい手持ちリストとして保存できます。<span
                class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span>メニューの</span
              >「<b>エクスポート</b>」では、表示中の英雄のデータをダウンロードできます。</span
            >
          </li>
          <li>
            <span
              >「<b>マップ</b>」の数を選び、続いて「<RouterLink to="/teams">編成</RouterLink
              >」ページと同じ要領でマップを選びます。「<b>頂上リーグ</b>」「<b>殿堂アリーナ</b>」「<b>ギルド対決</b>」「<b>混沌の戦場</b>」ではそれぞれのモードのマップを、「<b>デフォルト</b>」ではすべての盤面でマップ1を使います。最後に「<b>自動編成</b>」を押します。</span
            >
          </li>
          <li>
            <span
              >英雄一覧の上に編成セットが表示されます。各マップに1チームずつ配置され、チームごとに異なる残響が割り当てられます。同じ英雄が2回使われることはありません。<b>「編成」で開く</b>を押すと、「編成」ページに新しい編成として表示され、そのまま保存できます。</span
            >
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          「アリーナ」ページと「編成」ページでは、<HelpGenerateButton />
          を1回押すだけで、手持ちリストから各盤面の味方サイドを自動編成できます。<span
            class="help-wide"
            >その隣の <span class="help-inline-btn"><IconArrowUpRight :size="13" /></span> </span
          ><span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span
            >メニューの「<b>PvP自動編成ツールで開く</b>」</span
          >を押すと、各盤面のマップを引き継いでPvP自動編成ツールが開きます。マップエディターで作ったマップも引き継がれます。
        </li>
        <li>
          <span class="help-wide">「<b>自動編成</b>」の隣の</span
          ><span class="help-phone">英雄一覧の上にある</span
          ><UpgradeIcon
            kind="paragon"
            before-level
          />0+では、チームに使う英雄の最低グランドを選べます。それ未満の英雄は編成セットに入りませんが、手持ちリストにはそのまま残ります。
        </li>
        <li>
          各マップの下にある<SlIcon name="games" class="inline-icon" />
          は、チームが属する編成で記録された対戦数を全マップで合計したものです。
        </li>
        <li>
          <SlIcon name="lock" class="inline-icon" />
          は編成のコアとなる英雄を示します。これらの英雄は固定です。<SlIcon
            name="swap"
            class="inline-icon"
          />
          には、同じ編成の対戦記録をもとに、編成セットで使っていない手持ちの英雄が入れ替え候補として表示されます。左の英雄1体は、右のどの英雄とも入れ替えられます。左が2体1組の場合は、右のいずれかの組と入れ替えられます。候補はおすすめ順に並んでいます。
        </li>
        <li>
          「<b>仕組み</b>」では、編成セットが対戦記録からどう選ばれるか、勝利確率がどう計算されるかを解説しています。
        </li>
        <li>
          ページタイトルの横にある「<b>データについて</b>」では、どのシーズンの何戦分の対戦記録をもとにチームを選んでいるかを確認できます。
        </li>
      </ul>
    </div>
  </section>

  <section id="www" class="help-sec">
    <h2>どっちが勝つ？</h2>
    <div class="help-grid">
      <HelpWwwPicture />
      <div class="help-side">
        <p class="help-lead">
          頂上リーグの2チームを編成すると、どちらが勝ちそうか、その理由とあわせて確認できます。
        </p>
        <ol class="help-steps">
          <li>
            <span
              >「<b>ガイド</b>」から「<RouterLink :to="WWW_PATH">どっちが勝つ？</RouterLink
              >」を開きます。最初は1戦だけが用意されています。「<b>戦闘を追加</b>」で、頂上リーグの1試合と同じ5戦まで増やせます。</span
            >
          </li>
          <li>
            <span class="help-mouse"
              >空き枠をクリックし、開いた一覧から英雄を選びます。選んだ英雄は、チームの枠に順番に入っていきます。枠に入っている英雄をクリックすると、その英雄を外せます。</span
            >
            <span class="help-touch"
              >枠をタップしてから、一覧で英雄をタップします。枠に入っている英雄をタップすると、その英雄を外せます。</span
            >
          </li>
          <li>
            <span
              >各チームの一番外側にある丸い枠を<span class="help-mouse">クリック</span
              ><span class="help-touch">タップ</span
              >すると、残響を選べます。幻霊は、編成した英雄に応じて自動で決まります。</span
            >
          </li>
          <li>
            <span
              >強化レベルは、各英雄の下にある <UpgradeIcon kind="paragon" /> と
              <UpgradeIcon kind="refinement" />
              で設定します。<span class="help-wide">チームの</span
              ><span class="help-phone">ページ上部の</span
              >「<b>強化</b>」メニューを使えば、チーム全体をまとめて設定できます。英雄を入れた時点の強化レベルは、チームAでは手持ちリストのレベル、チームBでは最大強化です。</span
            >
          </li>
          <li>
            <span
              >「<b>勝敗予想</b>」を押します。「<b>理由</b>」には、勝利確率の内訳が英雄、相性、残響、強化に分けて表示されます。行を<span
                class="help-mouse"
                >クリック</span
              ><span class="help-touch">タップ</span>すると、その根拠を確認できます。</span
            >
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          2戦以上ある場合は、ゲームと同じように、1つのチームが試合全体で同じ英雄と同じ残響を使えるのは1回ずつです。そのため、すでに使っている英雄と残響は一覧に表示されません。結果には、チームAが過半数の戦闘に勝つ確率と、戦闘ごとのボタンが表示されます。ボタンを選ぶと、その戦闘の予想の理由を確認できます。戦闘名の横の×を押すと、その戦闘が削除されます。
        </li>
        <li>
          <span class="help-wide">「<b>スクリーンショット</b>」</span
          ><span class="help-phone"
            ><span class="help-inline-btn"><IconImagePlus :size="13" /></span> </span
          >を使うと、頂上リーグ決勝トーナメントの対戦情報画面から5戦すべてを入力できます。スクリーンショットは1枚でも、スクロールしながら撮った複数枚でもかまいません。ただし、各チームにつき、すべてのカードが端まで写っているスクリーンショットが少なくとも1枚必要です。
        </li>
        <li>
          チームの英雄は5体未満でもかまいません。空き枠は1つごとに、記録上最も弱い英雄よりもさらに弱い未強化の英雄として計算されます。
        </li>
        <li>
          予想結果の横に表示されるマークは、対戦数の少ない英雄がいる場合など、記録が不足している箇所があることを知らせます。そうした英雄は、平均に近い強さとして計算されます。
        </li>
        <li>
          「<b>サイドを入れ替え</b>」を押すと、2つのチームが入れ替わります。「<b>クリア</b>」を押すと、すべての戦闘の入力内容が消去されます。<span
            class="help-phone"
            >どちらも<span class="help-inline-btn"><IconMore :size="13" /></span
            >メニューにあります。</span
          >
        </li>
      </ul>
    </div>
  </section>

  <section id="hd-board" class="help-sec">
    <h2>グローリーマッチの盤面</h2>
    <div class="help-grid">
      <HelpDuelPicture />
      <div class="help-side">
        <p class="help-lead">
          グローリーマッチでの配置を考えるときに使えます。英雄と体験ユニットをそれぞれのランクで配置し、装備と各サイドの霊器も設定できます。
        </p>
        <ol class="help-steps">
          <li>
            <span
              >「アリーナ」ページで「<b>グローリーマッチ</b>」タブを開きます。盤面がグローリーマッチ専用の盤面に切り替わりますが、アリーナの盤面はそのまま残ります。マップは、<span
                class="help-wide"
                >タブの右端</span
              ><span class="help-phone">盤面の上</span>にあるメニューで選びます。</span
            >
          </li>
          <li>
            <span class="help-mouse"
              >「<b>ユニット</b>」でユニットをクリックすると、盤面に配置されます。空きマスをクリックして、その場に表示される一覧から選ぶこともできます。この一覧に表示するユニットは、「<b>ショップ</b>」と「<b>体験</b>」で切り替えます。</span
            >
            <span class="help-touch"
              >空きマスをタップしてから、「<b>ユニット</b>」でユニットをタップします。</span
            >
          </li>
          <li>
            <span class="help-mouse"
              >配置した英雄にカーソルを合わせると、3つのボタンが表示されます。左上の「<b>+</b>」で装備を付け、右上の「<b>体</b>」で通常の英雄と体験カードの英雄を切り替え、左下にあるランクの頭文字（例：「<b>エ</b>」）でランクを順に切り替えます。</span
            >
            <span class="help-touch"
              >配置した英雄をタップすると、その上に3つのボタンが並びます。ランクの頭文字（例：「<b>エ</b>」）でランクを順に切り替え、「<b>+</b>」で装備を付け、「<b>体</b>」で通常の英雄と体験カードの英雄を切り替えます。</span
            >
          </li>
          <li>
            <span
              >「<b>霊器</b>」で霊器を<span class="help-mouse">クリック</span
              ><span class="help-touch">タップ</span
              >すると味方サイドに設定され、もう1つ選ぶと敵サイドに設定されます。盤面上の霊器を<span
                class="help-mouse"
                >クリック</span
              ><span class="help-touch">タップ</span
              >すると、別の霊器に変更したり、レベルを設定したりできます。</span
            >
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          同じ英雄は、1つのサイドに通常の英雄として1体、体験カードの英雄として複数体を配置できます。セレスチアルとカタストロフの英雄、およびモンスターは体験カードでしか入手できないため、「<b>体</b>」は常にオンのままです。
        </li>
        <li>
          同じサイドに同じ英雄を複数体配置すると、それらの英雄は1つの装備を共有します。<span
            class="help-mouse"
            >「<b>装備</b>」から装備を英雄へドラッグして付けることもできます。</span
          >
        </li>
        <li>
          各霊器の横のバッジは、そのサイドの<RouterLink :to="guidePath('factions')"
            >同勢力バフ</RouterLink
          >を示します。
        </li>
        <li>
          <span class="help-mouse"
            >装備や霊器にカーソルを合わせると、効果を確認できます。ユニットを右クリックすると、スキルを確認できます。モンスターのスキルも同じ方法で確認できます。</span
          >
          <span class="help-touch"
            >ユニットを長押しすると、スキルを確認できます。モンスターのスキルも同じ方法で確認できます。</span
          >
        </li>
        <li>
          「<b>盤面情報</b>」で英雄カードをオンにすると、盤面の下に並ぶカードでも同じ3つのボタンを使えます。
        </li>
        <li>
          「<b>リンク</b>」「<b>コピー</b>」「<b>ダウンロード</b>」は、アリーナの盤面と同じように使えます。
        </li>
      </ul>
    </div>
  </section>

  <section id="hd-shop" class="help-sec">
    <h2>グローリーマッチのショップ計算機</h2>
    <div class="help-grid">
      <HelpShopPicture />
      <div class="help-side">
        <p class="help-lead">
          グローリーマッチで今ショップに並んでいる商品と、狙っている英雄や装備を入力すると、最初に何をすればよいかがわかります。
        </p>
        <ol class="help-steps">
          <li>
            <span
              >「<b>ガイド</b>」から「<RouterLink :to="HD_SHOP_PATH">ショップ計算機</RouterLink
              >」を開きます。</span
            >
          </li>
          <li>
            <span
              >「<b>ショップレベル</b>」と、手持ちの「<b>栄誉勲章</b>」の数を設定します。次のラウンドでショップレベルが上がる場合は、「<b>次のラウンドでレベルアップ</b>」をオンにします。</span
            >
          </li>
          <li>
            <span
              >8枚のカードを1枚ずつ<span class="help-mouse">クリック</span
              ><span class="help-touch">タップ</span
              >して、ショップに表示されている商品を選びます。ゲーム内でロックしたカードは、カードの鍵のアイコンを押します。すでに購入したカードには「<b>購入済み</b>」を選びます。「<b>ランダム</b>」を押すと、ショップの例が入力されます。</span
            >
          </li>
          <li>
            <span
              >「<b>目標</b>」に、狙っている英雄と装備を追加します。英雄は、あと何枚必要かも設定します。</span
            >
          </li>
          <li>
            <span
              >「<b>計算</b>」を押します。目標ごとに、今ラウンド中に達成できる確率が最も高い手（「<b>最高確率</b>」）と、平均で消費する栄誉勲章が最も少ない手（「<b>最少消費</b>」）が表示されます。今ラウンドはそこで切り上げたほうがよい場合は、その旨も表示されます。</span
            >
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          計算結果はすぐに表示されます。範囲で表示された確率は、その後数秒かけて幅が狭まっていきます。
        </li>
        <li>
          「<b>最善の一手で再計算</b>」を押すと、おすすめの手を実行したものとして計算し直します。
        </li>
        <li>
          「<b>手持ちの英雄</b>」には、パックから出たら売却する英雄と、すでにミシックに到達している英雄を登録します。
        </li>
        <li>
          ショップレベルが上がる前からロックしているカードには、ロックした時点のショップレベルが表示されます。レベルを<span
            class="help-mouse"
            >クリック</span
          ><span class="help-touch">タップ</span>すると変更できます。
        </li>
        <li>
          「<b>出現確率を見る</b>」では、ショップレベルごとにショップに並ぶ可能性のある商品を確認できます。計算のしくみは「<RouterLink
            :to="HD_SHOP_PROBABILITY_PATH"
            >確率のしくみ</RouterLink
          >」で解説しています。
        </li>
      </ul>
    </div>
  </section>

  <section id="reference" class="help-sec">
    <h2>早見表</h2>
    <div class="help-grid">
      <div>
        <h3 class="help-col-h">盤面の表示</h3>
        <div class="help-rows">
          <HelpToggle label="平面表示" />
          <p>マップを真上から見た表示にします</p>
          <HelpToggle label="反転" />
          <p>マップの向きを反転します</p>
          <HelpToggle label="味方のみ" />
          <p>敵サイドを非表示にします（スクリーンショットを撮るときに便利です）</p>
          <HelpToggle label="盤面情報" split />
          <p>マス番号、英雄カードと強化レベル、「配置のヒント」などを盤面に表示します</p>
          <HelpToggle label="対戦形式" menu />
          <p>シーズン限定の要素なしで編成したり、共同作戦の英雄を追加したりできます</p>
        </div>
      </div>
      <div>
        <h3 class="help-col-h">英雄の強化レベル</h3>
        <div class="help-rows">
          <UpgradePill :paragon="2" :refinement="1" />
          <p>
            <span class="help-mouse">レベルをクリックすると、別のレベルを選べます。</span
            ><span class="help-touch">レベルをタップすると、別のレベルを選べます。</span>
          </p>
          <span inert
            ><UpgradeDock><UpgradeLayerChips :lit="ATTR_PARAGON" /></UpgradeDock
          ></span>
          <p>
            「盤面情報」で英雄カードをオンにすると、このバーで片方のサイドの英雄全員の強化レベルをまとめて上げたり、MAXにしたりできます
          </p>
        </div>
        <h3 class="help-col-h">キーボード</h3>
        <div class="help-rows">
          <span><kbd>Ctrl</kbd> <kbd>K</kbd></span>
          <p>
            どのページからでも英雄、幻霊、残響、グローリーマッチ、ガイドを検索できます。Macでは
            <span class="help-keys"><kbd>⌘</kbd> <kbd>K</kbd> です。</span>
          </p>
          <span><kbd>/</kbd></span>
          <p>このキーでも検索を開けます</p>
          <span><kbd>Alt</kbd> <kbd>L</kbd></span>
          <p>次の言語に切り替えます</p>
          <span><kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd></span>
          <p>「開幕」リストで前後のステップに移動します</p>
          <span><kbd>Esc</kbd></span>
          <p>ポップアップを閉じます</p>
        </div>
      </div>
      <div>
        <h3 class="help-col-h">サイドパネルのタブ</h3>
        <div class="help-rows">
          <span class="help-tab">アリーナ</span>
          <p>「英雄」「シーズン」「魔法アクセ」「マップ」「開幕」の5つのリスト</p>
          <span class="help-tab">英雄</span>
          <p>すべての英雄を勢力・職業・スキル効果で絞り込めます</p>
          <span class="help-tab">シーズン</span>
          <p>今シーズンの幻霊と残響</p>
          <span class="help-tab">魔法アクセ</span>
          <p>今シーズンの魔法アクセと、ミシック魔法アクセのルーン</p>
          <span class="help-tab">マップ</span>
          <p>別のマップを選んだり、自分で描いたりできます</p>
          <span class="help-tab">開幕</span>
          <p>戦闘開始時に各英雄がとる行動を順番に確認できます（「アリーナ」ページのみ）</p>
          <span class="help-tab">手持ち</span>
          <p>所持している英雄とその強化レベル</p>
          <span class="help-tab">グローリーマッチ</span>
          <p>グローリーマッチのユニット、霊器、装備と、専用の盤面</p>
          <span class="help-tab">保存済み</span>
          <p>保存した編成（「<RouterLink to="/teams">編成</RouterLink>」ページ）</p>
        </div>
      </div>
    </div>
  </section>

  <section id="tips" class="help-sec">
    <h2>便利な使い方</h2>
    <ul class="help-grid help-tips">
      <li>
        <IconSearch :size="18" />
        <span>英雄にカーソルを合わせると、勢力、職業、射程、初期SPが表示されます。</span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span
          >「<b>盤面情報</b>」をオンにし、そのメニューで「<b>配置のヒント</b>」にチェックを入れてから、味方の英雄<span
            class="help-mouse"
            >にカーソルを合わせる</span
          ><span class="help-touch">をタップする</span
          >と、今の位置がその英雄に適している理由を確認できます。スキルで誰にどんな効果を与えるか、その英雄が前寄りか後ろ寄りかがわかります。より適したマスがあれば、緑の枠で示されます。</span
        >
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span><b>Shift</b>を押しながら右クリックすると、ブラウザの通常のメニューが開きます。</span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>幻霊と残響のスキルも、英雄と同じ方法で確認できます。</span>
      </li>
      <li>
        <IconBell :size="18" />
        <span
          >ドレアルやナツのように、戦闘前にモードを選ぶ英雄もいます。英雄に付いているボタンが現在のモードを示し、「<b>スキル</b>」がオンのときは矢印もそのモードの色になります。<span
            class="help-mouse"
            >ボタンをクリックすると、モードが切り替わります。</span
          ><span class="help-touch"
            >モードを切り替えるには、英雄をタップしてから、「<b>スキル</b>」の横にある丸いボタンをタップします。</span
          ></span
        >
      </li>
      <li>
        <IconLink :size="18" />
        <span
          >「<b>リンク</b>」は、盤面の内容をすべて含んだリンクをコピーします。このリンクを送れば、友だちもまったく同じ盤面を見られます。「<b>コピー</b>」と「<b>ダウンロード</b>」は、盤面を画像として保存します。</span
        >
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>ポップアップで開く英雄一覧にも、上部に手持ちリストを選ぶメニューがあります。</span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span
          >「アリーナ」ページでは、<span class="help-wide">タブの右端</span
          ><span class="help-phone">盤面の上</span
          >にあるマップメニューから、頂上リーグ、殿堂アリーナ、ギルド対決、混沌の戦場のマップをバフマス付きで読み込めます。マップ全体にかかる効果があれば、左上のアイコンで確認できます。</span
        >
      </li>
      <li>
        <IconFilter :size="18" />
        <span
          >「<b>ガイド</b>」の「<RouterLink :to="guidePath('mechanics')">スキル効果</RouterLink
          >」ページでは、スキル効果ごとに該当する英雄、幻霊、残響、グローリーマッチのアイテムをすべて確認できます。2つ以上選ぶと、そのすべてを持つものが表示されます。英雄や幻霊などを選ぶと、そのスキル効果が表示されます。</span
        >
      </li>
      <li>
        <IconGlobe :size="18" />
        <span
          ><RouterLink to="/skills">スキルページ</RouterLink
          >は、英雄のほか幻霊、残響、グローリーマッチも16言語で読めます。ページ上部のメニューで切り替えてください。</span
        >
      </li>
      <li>
        <IconImage :size="18" />
        <span
          >「<RouterLink to="/teams">編成</RouterLink>」ページ<span class="help-phone"
            >の<span class="help-inline-btn"><IconMore :size="13" /></span>メニュー</span
          >には、複数のスクリーンショットを1枚の画像にまとめる「<b>画像結合</b>」があります。</span
        >
      </li>
      <li>
        <IconDownload :size="18" />
        <span>「編成」ページでは、盤面ごとにコピーとダウンロードのボタンがあります。</span>
      </li>
      <li>
        <IconSave :size="18" />
        <span
          >「<b>クリア</b>」<span class="help-phone"
            ><span class="help-inline-btn"><IconTrash :size="13" /></span></span
          >で盤面を空にしても、読み込んだ編成は選択されたままです。「<b>保存</b>」を押すと、その編成が更新されます。</span
        >
      </li>
    </ul>
  </section>

  <p class="help-foot reading-meta">
    うまく動かないところがありましたか？
    <button type="button" class="link-button" @click="openContact">フィードバックを送る</button>
  </p>
</template>
