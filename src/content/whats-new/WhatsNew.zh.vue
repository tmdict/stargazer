<script setup lang="ts">
import LinkHeading from '@/components/ui/LinkHeading.vue'
import RunePicture from '@/components/ui/RunePicture.vue'
import WhatsNewDrivePicture from '@/components/whats-new/WhatsNewDrivePicture.vue'
import WhatsNewInteractionsPicture from '@/components/whats-new/WhatsNewInteractionsPicture.vue'
import WhatsNewJapanese from '@/components/whats-new/WhatsNewJapanese.vue'
import WhatsNewNotePicture from '@/components/whats-new/WhatsNewNotePicture.vue'
import WhatsNewSkillPagePicture from '@/components/whats-new/WhatsNewSkillPagePicture.vue'
import { whatsNewEditionDate } from '@/composables/useWhatsNew'
import { HD_INTERACTIONS_PATH, TOTO_SITE_URL } from '@/lib/guide'
import { skillPath } from '@/lib/skillPath'
import { curatedHeroName } from '@/utils/skillLabels'

const editionDate = whatsNewEditionDate('zh')
</script>

<template>
  <article>
    <h1>最近更新 · {{ editionDate }}</h1>

    <section class="whats-new-entry">
      <h2>日语版上线</h2>
      <WhatsNewJapanese />
      <p>Stargazer 现已支持日语，可以在页面顶部的语言菜单中切换。</p>
    </section>

    <section class="whats-new-entry">
      <h2>Google Drive 同步</h2>
      <RunePicture><WhatsNewDrivePicture /></RunePicture>
      <p>
        在阵容页面点击<b>数据</b>，然后在弹出的窗口中点击<b>连接 Google Drive</b
        >。之后每点一次窗口中的<b>立即同步</b>，保存的阵容和英雄池就会备份到你自己的
        Drive，并带回你在其他设备上的改动。
      </p>
      <p>
        <b>数据</b
        >可以从页面顶部的帮助菜单和每个页面的底部打开，保存的数据都在这里管理：导出或导入备份文件、连接
        Google Drive，或删除此浏览器中保存的内容。
      </p>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading to="/skills">技能页面</LinkHeading>
      <RunePicture><WhatsNewSkillPagePicture /></RunePicture>
      <p>
        技能页面经过全面改版，在宽屏上阅读更舒适，同时仍然可以通过<b>英雄</b>标签页快速切换英雄。
      </p>
    </section>

    <section class="whats-new-entry">
      <h2>新的技能详解</h2>
      <p>
        作为与 Toto 的
        <a :href="TOTO_SITE_URL" target="_blank" rel="noopener noreferrer">Honor Duel Lab</a>
        合作的一部分，我们为24位英雄新增了34条技能详解，其中的机制均由 Toto
        亲手测试。下面是其中几个例子：
      </p>
      <div class="whats-new-guides">
        <div class="link-area">
          <LinkHeading sub :to="skillPath('zh', 'peggy')">
            {{ curatedHeroName('peggy', 'zh') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="peggy" /></RunePicture>
          <p>每名“皇家近卫”出现在哪里，以及怎样布阵能让卫兵引开敌方前排或翻过墙壁。</p>
        </div>
        <div class="link-area">
          <LinkHeading sub :to="skillPath('zh', 'thane')">
            {{ curatedHeroName('thane', 'zh') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="thane" /></RunePicture>
          <p>他与哪些对手切磋、按什么顺序，以及落在对手身旁的哪个格子。</p>
        </div>
        <div class="link-area">
          <LinkHeading sub :to="skillPath('zh', 'evie')">
            {{ curatedHeroName('evie', 'zh') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="evie" /></RunePicture>
          <p>战斗开始时她侦查哪些格子、之后按什么顺序侦查其余敌人，以及羽毛笔跟随哪位友军。</p>
        </div>
      </div>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading :to="HD_INTERACTIONS_PATH">荣誉对决技能互动</LinkHeading>
      <RunePicture><WhatsNewInteractionsPicture /></RunePicture>
      <p>
        英雄技能、装备和灵器在荣誉对决专属规则下的表现。英雄的技能页面会链接到该英雄的对应部分。由
        Toto 撰写。
      </p>
    </section>
  </article>
</template>
