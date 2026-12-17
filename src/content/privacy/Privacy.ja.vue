<script setup lang="ts">
import { useContactForm } from '@/composables/useContactForm'
import { useDataPopup } from '@/composables/useDataPopup'

const { open: openContact } = useContactForm()
const { open: openData } = useDataPopup()
</script>

<template>
  <article>
    <h1>プライバシー</h1>
    <p>
      Stargazerにアカウントはなく、サイトで作成した内容がStargazerに送信されることもありません。Google
      Driveに接続しない限り、編成はお使いのブラウザ内にのみ保存されます。
    </p>

    <h2>ブラウザに保存される内容</h2>
    <p>
      ボード、保存した編成、手持ちリスト、設定は、この端末のブラウザに保存されます。<button
        type="button"
        class="link-button"
        @click="openData"
      >
        データ</button
      >ポップアップで、保存されている内容の確認、エクスポート、削除ができます。
    </p>

    <h2>Google Drive</h2>
    <p>
      Google Driveへの接続は任意です。接続すると、保存した編成と手持ちリストをご自身のGoogle
      Driveにバックアップし、端末間で同期します。
    </p>
    <ul>
      <li>
        <strong>Stargazerがアクセスできるもの。</strong>要求する権限は1つだけです。Google
        Drive内にあるStargazer自身のアプリデータの表示、作成、削除です。その他のファイルを表示、変更、削除することはできません。
      </li>
      <li>
        <strong>読み取るもの。</strong
        >Stargazerが作成したバックアップと、Googleアカウントのメールアドレスです。メールアドレスはお使いのブラウザだけが読み取り、どのアカウントで接続しているかがわかるよう「接続中」の行に表示されます。Stargazerに送信されることはなく、サイトの管理者が見ることもできません。
      </li>
      <li>
        <strong>保存するもの。</strong
        >バックアップファイル2つです。1つは保存した編成、もう1つは手持ちリストで、ご自身のDriveにアプリデータとして保存されます。メールアドレスと最後に同期した内容の記録は、ブラウザに保存されます。
      </li>
      <li>
        <strong>データの行き先。</strong
        >ブラウザとGoogleの間で直接やり取りされます。Googleアカウントの情報がStargazerや第三者に送信されることはなく、このバックアップと同期以外の目的には使用しません。
      </li>
      <li>
        <strong>やめる方法。</strong
        ><button type="button" class="link-button" @click="openData">データ</button
        >ポップアップの「接続を解除」で、このブラウザは接続を忘れます。「Driveのコピーを削除」で、Drive上のバックアップを削除し、Stargazerのアクセス権を取り消します。Googleアカウントの設定からも、いつでもStargazerのアクセス権を削除できます。
      </li>
    </ul>

    <h2>お問い合わせフォーム</h2>
    <p>
      お問い合わせフォームから送信したメッセージは、フォーム配信サービスを通じてサイトの管理者に届きます。含まれるのは入力した内容だけです。メッセージ本文と、入力した場合は名前です。
    </p>

    <h2>アクセスの集計</h2>
    <p>
      サイトをホスティングしているサービスが、アクセス数と訪問者数を合計として集計することがあります。この合計から個人を特定することはできません。この集計を除き、サイト自体は、トラッキング、広告、Cookieを追加しません。
    </p>

    <h2>ご質問</h2>
    <p>
      このページについてのご質問は、<button type="button" class="link-button" @click="openContact">
        お問い合わせフォーム</button
      >をご利用ください。
    </p>
  </article>
</template>
