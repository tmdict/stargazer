<script setup lang="ts">
import { useContactForm } from '@/composables/useContactForm'
import { useDataPopup } from '@/composables/useDataPopup'

const { open: openContact } = useContactForm()
const { open: openData } = useDataPopup()
</script>

<template>
  <article>
    <h1>隐私</h1>
    <p>
      Stargazer
      没有账号系统，你在本站制作的内容也不会发送给本站。你的阵容保存在自己的浏览器中，除非你选择连接
      Google Drive。
    </p>

    <h2>保存在浏览器中的内容</h2>
    <p>
      你的棋盘、已保存的阵容、英雄池和设置都保存在这台设备的浏览器中。在<button
        type="button"
        class="link-button"
        @click="openData"
      >
        数据</button
      >弹窗中可以查看保存了哪些内容，并导出或删除它们。
    </p>

    <h2>Google Drive</h2>
    <p>
      是否连接 Google Drive 由你决定。连接后，已保存的阵容和英雄池会备份到你自己的 Google
      Drive，并在你的各设备之间同步。
    </p>
    <ul>
      <li>
        <strong>Stargazer 能访问什么。</strong>只申请一项权限：查看、创建和删除它自己在你的 Google
        Drive 中的应用数据。它无法查看、修改或删除你的其他文件。
      </li>
      <li>
        <strong>它读取什么。</strong>它自己创建的备份，以及你的 Google
        账号邮箱地址。邮箱地址只由你的浏览器读取，显示在“已连接”一行，方便你确认连接的是哪个账号。它不会发送给
        Stargazer，本站维护者也无法看到。
      </li>
      <li>
        <strong>它保存什么。</strong
        >两个备份文件，一个存放已保存的阵容，一个存放英雄池，作为应用数据保存在你自己的 Drive
        中。你的邮箱地址和上次同步的记录保存在你的浏览器中。
      </li>
      <li>
        <strong>数据去向。</strong>只在你的浏览器和 Google 之间直接传输。你的 Google
        账号中的任何内容都不会发送给 Stargazer 或其他任何人，也不会用于备份和同步以外的用途。
      </li>
      <li>
        <strong>如何停止。</strong>在<button type="button" class="link-button" @click="openData">
          数据</button
        >弹窗中，“断开连接”会让当前浏览器不再记住这个连接；“删除 Drive 副本”会删除你 Drive
        中的备份，并撤销 Stargazer 的访问权限。你也可以随时在 Google 账号设置中移除 Stargazer
        的访问权限。
      </li>
    </ul>

    <h2>联系表单</h2>
    <p>
      你通过联系表单发送的消息，会经由表单投递服务送达本站维护者。其中只包含你填写的内容：消息正文，以及你填写的名字（如果有）。
    </p>

    <h2>访问统计</h2>
    <p>
      托管本站的服务可能会统计访问量和访客总数，这些总数无法对应到任何个人。除上述统计外，本站自身不添加任何跟踪、广告或
      Cookie。
    </p>

    <h2>疑问</h2>
    <p>
      对本页内容有任何疑问，请使用<button type="button" class="link-button" @click="openContact">
        联系表单</button
      >。
    </p>
  </article>
</template>
