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
  heroName: '芙莉莲',
  title: '终极技能：一般攻击魔法',
  meta: '冷却时间：0 · 初始冷却时间：0 · 技能范围：全场',
  text: '芙莉莲移动至尽可能最靠后的能覆盖最多敌人的位置，对3格矩形范围的敌人发射持续3秒的魔法攻击。',
}
</script>

<template>
  <div class="help-top">
    <div>
      <h1 class="help-title">Stargazer 使用说明</h1>
      <p class="help-intro">先看基本操作，其他内容在下面，需要时再查。</p>
    </div>
    <HelpModeSwitch mouse="鼠标" touch="触屏" />
  </div>

  <section id="grid" class="help-sec">
    <h2>棋盘操作</h2>
    <ol class="help-grid help-basics">
      <li>
        <HelpBasicsPicture kind="add" />
        <h3>添加英雄</h3>
        <p class="help-mouse">
          点击空格子，旁边会弹出英雄列表。点英雄就能放上去，也可以输入名字，只剩一个英雄时按
          <kbd>Enter</kbd>。光标会一直停在搜索框里，可以接着输入、按
          <kbd>Enter</kbd>，连续放好几个。
        </p>
        <p class="help-touch">先点空格子，再点下方列表里的英雄。</p>
      </li>
      <li>
        <HelpBasicsPicture kind="move" />
        <h3>移动或交换</h3>
        <p class="help-mouse">把英雄拖到其他格子。拖到另一个英雄身上，两人会互换位置。</p>
        <p class="help-touch">先点英雄，再点想去的格子。点另一个英雄则互换位置。</p>
      </li>
      <li>
        <HelpBasicsPicture kind="remove" />
        <h3>移除英雄</h3>
        <p class="help-mouse">
          在棋盘上点一下英雄，或在英雄列表里再点一次。已经上场的英雄在列表中显示为灰色。
        </p>
        <p class="help-touch">
          在棋盘上连点两下英雄，或在英雄列表里再点一次。已经上场的英雄在列表中显示为灰色。
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="target" />
        <h3>技能目标</h3>
        <p>
          <b>技能</b
          >开启时，箭头会显示每个英雄的攻击目标，技能范围也会标在地图上。在它的菜单里可以单独关闭某个英雄或神器的显示，也可以关闭友方或敌方全部的显示。淡色虚线箭头指向因战斗开始时无法被选中而被跳过的英雄。
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="skills" :skill="SKILL" />
        <h3>查看技能</h3>
        <p class="help-mouse">
          在棋盘上或英雄列表里右键点击任意英雄。鼠标停在英雄上，可以看到阵营、职业和射程。
        </p>
        <p class="help-touch">在棋盘上或英雄列表里长按任意英雄，等圆圈转满即可。</p>
      </li>
      <li>
        <HelpBasicsPicture kind="mechanics" />
        <h3>按机制筛选</h3>
        <p>
          在英雄列表上方的<b>机制</b>里选一种效果，比如<b>召唤</b>或<b>削能</b>。有些还能再细分，比如<b>非永久增益</b>里的<b>开场</b>。<span
            class="help-mouse"
            >点 <b>+</b> 可以把主要机制展开成按钮，其余的点最后一个按钮查看。</span
          >
        </p>
      </li>
    </ol>
  </section>

  <section id="teams" class="help-sec">
    <h2>阵容与保存的阵容</h2>
    <div class="help-grid">
      <HelpTeamsPicture />
      <div class="help-side">
        <p class="help-lead">同时规划多场对战，并保存喜欢的阵容。</p>
        <ol class="help-steps">
          <li>
            <span>
              选择<b>地图</b>数量（1 到
              5）。<b>巅峰联赛</b>、<b>巅峰竞技场</b>、<b>公会征锋</b>和<b>纷战争锋</b>会载入对应的比赛地图。
            </span>
          </li>
          <li>
            <span class="help-mouse"
              >像在竞技场里一样布置每个棋盘。想更换某个棋盘的地图，点它下方的<span
                class="help-inline-btn round neutral"
                ><IconTiles :size="12" /></span
              >。想交换两个棋盘，把<span class="help-inline-btn round"><IconSwap :size="10" /></span
              >拖到另一个棋盘上。</span
            >
            <span class="help-touch"
              >像在竞技场里一样布置每个棋盘。想更换某个棋盘的地图，点它下方的<span
                class="help-inline-btn round neutral"
                ><IconTiles :size="12" /></span
              >。想交换两个棋盘，先点<span class="help-inline-btn round"
                ><IconSwap :size="10" /></span
              >，再点另一个棋盘。如果显示<b>再次点击交换</b>，再点一次即可。</span
            >
          </li>
          <li>
            <span>
              <b>保存</b>会把阵容加入<b>阵容</b>标签页，如果是载入的阵容则直接更新。<span
                class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里的</span
              ><b>另存为</b>会另外存一份。
            </span>
          </li>
          <li>
            <span>
              <span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里的</span
              ><b>载入</b>可以把已保存阵容的一方放回棋盘，敌我两边都行。
            </span>
          </li>
          <li>
            <span> 在<b>阵容</b>标签页的搜索框里输入英雄或神器的名字，就能找出用到它的阵容。 </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>在<b>阵容</b>标签页里，点阵容名称即可重命名。</li>
        <li>
          从搜索框下方的列表里选中英雄或神器，就只显示把它们放在同一方的阵容。也可以搜阵容名称。
        </li>
        <li>
          <span class="help-wide"
            ><span class="help-inline-btn"><IconImagePlus :size="13" /></span></span
          ><span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里的<b
              >导入截图</b
            ></span
          >
          可以从对战截图导入整场对局，详见<a href="#import">从截图导入</a>。
        </li>
        <li>
          保存的阵容存在你的浏览器里，用<span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里的</span
          ><b>导出</b>可以备份成文件。
        </li>
        <li>
          在任意页面点顶部 <span class="help-inline-btn"><IconHelp :size="13" /></span>
          里的<b>数据</b>，可以备份保存的阵容和英雄池。
        </li>
      </ul>
    </div>
  </section>

  <section id="rosters" class="help-sec">
    <h2>英雄池</h2>
    <div class="help-grid">
      <HelpRostersPicture />
      <div class="help-side">
        <p class="help-lead">
          英雄池就是你拥有的英雄和他们的强化等级。选中后，英雄列表只显示这些英雄。
        </p>
        <ol class="help-steps">
          <li>
            <span
              >打开<b>英雄池</b>标签页，点<span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里的</span
              ><b>新建</b>。<span class="help-wide">点铅笔图标可以改名。</span
              ><span class="help-phone">同一菜单里的<b>重命名</b>可以改名。</span></span
            >
          </li>
          <li>
            <span class="help-mouse">
              点选你拥有的英雄，也可以按住鼠标一次拖过多个英雄。再点英雄下方的
              <UpgradeIcon kind="paragon" /> 或 <UpgradeIcon kind="refinement" /> 调整等级。
            </span>
            <span class="help-touch">
              点选你拥有的英雄，再点英雄下方的 <UpgradeIcon kind="paragon" /> 或
              <UpgradeIcon kind="refinement" /> 调整等级。
            </span>
          </li>
          <li><span>在英雄列表顶部选择你的英雄池，英雄上场时会带上你设置的等级。</span></li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          英雄上方的<span class="help-wide">按钮</span
          ><span class="help-phone"><b>强化</b>菜单</span
          >会作用于当前显示的所有英雄。只想改一部分时，点<b>选择</b>，选好英雄后再选等级。
        </li>
        <li>选<b>全部英雄</b>可以重新看到所有英雄。</li>
        <li>
          英雄池存在你的浏览器里，用<span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里的</span
          ><b>导出</b>和<b>导入</b>可以转到其他设备。
        </li>
      </ul>
    </div>
  </section>

  <section id="import" class="help-sec">
    <h2>从截图导入</h2>
    <div class="help-grid">
      <HelpImportPicture />
      <div class="help-side">
        <p class="help-lead">把游戏截图变成保存的阵容或英雄池，不用一个个手动摆放英雄。</p>
        <h3 class="help-col-h">对局</h3>
        <ol class="help-steps">
          <li>
            <span>
              在<RouterLink to="/teams"><b>阵容</b>页面</RouterLink>，点<span class="help-wide"
                ><b>载入</b>旁边的<span class="help-inline-btn"
                  ><IconImagePlus :size="13" /></span></span
              ><span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里的<b
                  >导入截图</b
                ></span
              >。
            </span>
          </li>
          <li>
            <span
              >每张地图添加一张<b>战斗数据</b>界面，用于读取双方的英雄、强化等级、神器和胜方。</span
            >
          </li>
          <li>
            <span
              >想让每个英雄站在准确的格子上，再加上布阵截图。布阵截图也可以单独导入，每张导入一方的阵容。</span
            >
          </li>
          <li>
            <span
              >如果没能保存布阵，可以改为每张地图添加一张暂停的回放截图（需在电脑上），再设置每个单位的起始格子。</span
            >
          </li>
          <li>
            <span
              >先核对导入工具没把握的内容（会排在最前面），再点<b>另存为</b>。这场对局会存为一个新的阵容。</span
            >
          </li>
        </ol>
      </div>
      <div class="help-below">
        <h3 class="help-col-h">英雄池</h3>
        <ol class="help-steps">
          <li>
            <span
              >在<b>英雄池</b>标签页，点<span class="help-wide"><b>截图</b></span
              ><span class="help-phone"
                ><span class="help-inline-btn"><IconImagePlus :size="13" /></span></span
              >。</span
            >
          </li>
          <li>
            <span
              >添加<b>英雄厅堂</b>中的英雄截图。截图数量不限，只要每位英雄至少在一张截图中完整显示即可。</span
            >
          </li>
          <li>
            <span>核对没把握的英雄，再点<b>另存为新英雄池</b>。导入后会自动选中这个英雄池。</span>
          </li>
        </ol>
        <ul class="help-notes reading-secondary">
          <li><a href="#www">谁会赢？</a>也能导入截图，读取的是巅峰联赛淘汰赛对阵界面。</li>
          <li>可以在导入窗口的任意位置粘贴截图。</li>
          <li>裁剪过的截图和完整的手机截屏都能识别。</li>
          <li>截图宽度至少需要 400 像素。</li>
          <li>截图不会离开你的设备。</li>
          <li>
            你修正过的英雄，导入工具会记住，仅保存在此设备上。核对区下方的清除链接可以删掉这些记录。
          </li>
          <li>对局截图目前只在游戏语言为英文时测试过。</li>
        </ul>
      </div>
    </div>
  </section>

  <section id="maps" class="help-sec">
    <h2>地图编辑</h2>
    <div class="help-grid">
      <HelpMapsPicture />
      <div class="help-side">
        <p class="help-lead">修改竞技场的格子，或者画一张自己的地图。</p>
        <ol class="help-steps">
          <li>
            <span>在竞技场打开<b>竞技场</b>标签页下的<b>地图</b>列表，勾选<b>编辑图块</b>。</span>
          </li>
          <li>
            <span>
              选择格子类型：<b>空格</b>、<b>友方格子</b>、<b>敌人格子</b>、<b>障碍</b>或<b>可摧毁</b>。
            </span>
          </li>
          <li>
            <span class="help-mouse">点击格子即可涂上，也可以按住鼠标拖过多个格子。</span>
            <span class="help-touch">逐个点击想涂的格子。</span>
          </li>
          <li><span>取消勾选<b>编辑图块</b>，就能继续往棋盘上放英雄。</span></li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>涂到有英雄的格子上，英雄会被移除。</li>
        <li>
          <b>填充</b>把所有格子涂成选中的类型，<b>清除</b>把竞技场恢复原样。两者都会移除所有英雄。
        </li>
        <li>
          增益笔刷会在友方或敌方格子上放置增益，<b>无增益</b>则将其移除。带有增益的格子也可以同时设为<b>隐匿布阵区</b>。
        </li>
        <li>分享链接会保留你编辑过的地图。</li>
      </ul>
    </div>
  </section>

  <section id="generator" class="help-sec">
    <h2>PvP阵容生成器</h2>
    <div class="help-grid">
      <HelpGeneratorPicture />
      <div class="help-side">
        <p class="help-lead">
          用你自己的英雄，为 1 到 5
          张地图的比赛（包括巅峰联赛和巅峰竞技场）的每张地图各配一支队伍，队伍都选自玩家记录的对局。
        </p>
        <ol class="help-steps">
          <li>
            <span
              >在<b>攻略</b>里打开<RouterLink :to="SL_GENERATOR_PATH">PvP阵容生成器</RouterLink
              >。</span
            >
          </li>
          <li>
            <span
              ><span class="help-wide"
                >在<b>英雄池</b>旁选择你的英雄池，也可以用<b>截图</b>新建一个。</span
              ><span class="help-phone"
                >在页面上方选择你的英雄池，也可以用<span class="help-inline-btn"
                  ><IconImagePlus :size="13" /></span
                >新建一个。</span
              ><b>全部英雄</b>会用上所有英雄，并按满强化计算。</span
            >
          </li>
          <li>
            <span class="help-mouse">
              点击英雄可以加入或移除，也可以按住鼠标一次拖过多个英雄。再点英雄下方的
              <UpgradeIcon kind="paragon" /> 或
              <UpgradeIcon kind="refinement" />
              调整等级。修改会直接保存到你的英雄池。在<b>全部英雄</b>下，做出修改后会出现<b>保存</b>，可将屏幕上的英雄保存为新的英雄池；<span
                class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里的</span
              ><b>导出</b>会下载这些英雄。
            </span>
            <span class="help-touch">
              点英雄可以加入或移除，再点英雄下方的 <UpgradeIcon kind="paragon" /> 或
              <UpgradeIcon kind="refinement" />
              调整等级。修改会直接保存到你的英雄池。在<b>全部英雄</b>下，做出修改后会出现<b>保存</b>，可将屏幕上的英雄保存为新的英雄池；<span
                class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里的</span
              ><b>导出</b>会下载这些英雄。
            </span>
          </li>
          <li>
            <span
              >选择<b>地图</b>数量，再像在<RouterLink to="/teams">阵容页面</RouterLink
              >一样选地图：<b>巅峰联赛</b>、<b>巅峰竞技场</b>、<b>公会征锋</b>和<b>纷战争锋</b>使用对应的比赛地图，<b>默认</b>则每个棋盘都用地图
              1。然后点<b>生成</b>。</span
            >
          </li>
          <li>
            <span
              >结果显示在英雄上方：每张地图一支队伍，各带一件神器，同一英雄只用一次。<b>在阵容中打开</b>会把它作为新阵容在「阵容」页面打开，可以直接保存。</span
            >
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          竞技场和「阵容」页面上的<HelpGenerateButton />会用你的英雄池一键填好友方的棋盘。<span
            class="help-wide"
            >旁边的 <span class="help-inline-btn"><IconArrowUpRight :size="13" /></span> </span
          ><span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里的<b
              >在PvP阵容生成器中打开</b
            ></span
          >会在本页打开同样的棋盘（地图编辑里的地图也可以）。
        </li>
        <li>
          <span class="help-wide"><b>生成</b>旁边的</span><span class="help-phone">英雄上方的</span
          ><UpgradeIcon
            kind="paragon"
            before-level
          />0+用来设置队伍可用的最低冠阶。低于它的英雄不会进入这套阵容，但会照原样留在你的英雄池里。
        </li>
        <li>
          每张地图下方的<SlIcon name="games" class="inline-icon" />
          是这个阵容在所有地图上有记录的对局总数。
        </li>
        <li>
          <SlIcon name="lock" class="inline-icon" />
          标出核心英雄，这些英雄保留不动。<SlIcon name="swap" class="inline-icon" />
          列出同一阵容的记录队伍中出现过的替换，只用这套阵容没用到的你的英雄：左边的一位或两位英雄可以换成右边任意一个选项，越靠前越好。
        </li>
        <li><b>原理说明</b>解释了这套阵容是怎么从记录中选出来的，以及它的获胜几率是怎么算的。</li>
        <li>页面标题旁的<b>数据说明</b>写明这些队伍来自哪个赛季，以及涵盖多少局对局。</li>
      </ul>
    </div>
  </section>

  <section id="www" class="help-sec">
    <h2>谁会赢？</h2>
    <div class="help-grid">
      <HelpWwwPicture />
      <div class="help-side">
        <p class="help-lead">组好两支巅峰联赛队伍，看看哪一方更可能获胜，以及原因。</p>
        <ol class="help-steps">
          <li>
            <span
              >在<b>攻略</b>里打开<RouterLink :to="WWW_PATH">谁会赢？</RouterLink
              >。开始时只有一局，点<b>添加一局</b>可以增加，最多五局，也就是一场巅峰联赛的全部对局。</span
            >
          </li>
          <li>
            <span class="help-mouse">
              点击空位，再从弹出的列表里选英雄，英雄会依次填满这支队伍的空位。点击位置上的英雄即可移除。
            </span>
            <span class="help-touch">先点一个位置，再点列表里的英雄。点位置上的英雄即可移除。</span>
          </li>
          <li>
            <span
              ><span class="help-mouse">点击</span
              ><span class="help-touch">点</span
              >队伍最外侧的圆形位置，为队伍选择神器。幻灵由英雄决定。</span
            >
          </li>
          <li>
            <span
              >用每位英雄下方的 <UpgradeIcon kind="paragon" /> 和
              <UpgradeIcon kind="refinement" />
              调整等级，或者用<span class="help-wide">队伍的</span
              ><span class="help-phone">页面上方的</span><b>强化</b>菜单一次设置整队。加入 A
              队的英雄沿用你英雄池里的等级，加入 B 队的英雄为满强化。</span
            >
          </li>
          <li>
            <span
              >点<b>预测胜者</b>。<b>原因</b>把胜率拆成英雄、克制、神器和强化四部分。<span
                class="help-mouse"
                >点击</span
              ><span class="help-touch">点</span>某一行可以看到详细内容。</span
            >
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          有多局时，和游戏中一样，每支队伍的每位英雄和每件神器只能出场一次，所以列表会去掉已经用过的。结果会给出
          A 队赢下过半局数的概率，以及每一局的按钮，选中某一局可以看到它的原因。点某一局名称旁的 ×
          可以移除这一局。
        </li>
        <li>
          <span class="help-wide"><b>截图</b></span
          ><span class="help-phone"
            ><span class="help-inline-btn"><IconImagePlus :size="13" /></span></span
          >可以从巅峰联赛淘汰赛对阵界面填入全部五局。一张截图即可，也可以边滚动边截多张，只要每支队伍的卡片至少在一张中完整显示。
        </li>
        <li>队伍可以不满五人。每个空位按比记录中最弱的英雄更弱、且没有强化来计算。</li>
        <li>
          胜负结论旁的标记会提示记录不足的地方，比如记录很少的英雄。这样的英雄按接近一般水平计算。
        </li>
        <li>
          <b>交换阵营</b>会交换两支队伍，<b>清除</b>会清空所有对局。<span class="help-phone"
            >两者都在 <span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里。</span
          >
        </li>
      </ul>
    </div>
  </section>

  <section id="hd-board" class="help-sec">
    <h2>荣誉对决棋盘</h2>
    <div class="help-grid">
      <HelpDuelPicture />
      <div class="help-side">
        <p class="help-lead">
          规划荣誉对决的站位：摆上英雄和体验单位，设置他们的品质和装备，再配上双方的灵器。
        </p>
        <ol class="help-steps">
          <li>
            <span>
              在竞技场打开<b>荣誉对决</b>标签页。棋盘会换成荣誉对决专用的棋盘，竞技场的棋盘会原样保留。在<span
                class="help-wide"
                >标签栏右端的</span
              ><span class="help-phone">棋盘上方的</span>菜单里选地图。
            </span>
          </li>
          <li>
            <span class="help-mouse">
              点击<b>单位</b>里的单位就能放上去，也可以点击空格子，从弹出的列表里选。列表顶部的<b>商店</b>和<b>体验</b>决定列出哪些单位。
            </span>
            <span class="help-touch">先点空格子，再点<b>单位</b>里的单位。</span>
          </li>
          <li>
            <span class="help-mouse">
              把鼠标停在棋盘上的英雄上，会出现三个按钮。点左上角的 <b>+</b>
              给它配装备，点右上角的<b>体</b>在普通英雄和体验英雄之间切换，点左下角的品质字（比如<b>史</b>）依次切换品质。
            </span>
            <span class="help-touch">
              点一下棋盘上的英雄，它上方会出现三个按钮：品质字（比如<b>史</b>）依次切换品质，<b
                >+</b
              >
              给它配装备，<b>体</b>在普通英雄和体验英雄之间切换。
            </span>
          </li>
          <li>
            <span>
              在<b>灵器</b>里<span class="help-mouse">点击</span
              ><span class="help-touch">点</span>一件灵器，它会配给友方，再选一件则配给敌方。<span
                class="help-mouse"
                >点击</span
              ><span class="help-touch">点</span>棋盘上的灵器可以更换，或设置等级。
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          同一方只能上阵一位普通的同名英雄，但可以有多位体验英雄。半神和恶魔英雄以及怪物只能通过体验卡获得，所以它们的<b>体</b>始终亮着。
        </li>
        <li>
          同一方的同名英雄共用一件装备。<span class="help-mouse"
            >也可以把<b>装备</b>里的装备直接拖到英雄身上。</span
          >
        </li>
        <li>
          灵器旁的标记显示该方的<RouterLink :to="guidePath('factions')">同阵营增益</RouterLink>。
        </li>
        <li>
          <span class="help-mouse"
            >鼠标停在装备或灵器上可以看到效果。右键点击任意单位可以查看技能，怪物也一样。</span
          >
          <span class="help-touch">长按任意单位可以查看技能，怪物也一样。</span>
        </li>
        <li>打开<b>地图信息</b>里的英雄卡片后，棋盘下方的卡片上也有这三个按钮。</li>
        <li><b>链接</b>、<b>复制</b>和<b>下载</b>的用法和竞技场棋盘一样。</li>
      </ul>
    </div>
  </section>

  <section id="hd-shop" class="help-sec">
    <h2>荣誉对决商店计算器</h2>
    <div class="help-grid">
      <HelpShopPicture />
      <div class="help-side">
        <p class="help-lead">把眼前的荣誉对决商店和想要的目标填进去，看看第一步该怎么做。</p>
        <ol class="help-steps">
          <li>
            <span>在<b>攻略</b>里打开<RouterLink :to="HD_SHOP_PATH">商店计算器</RouterLink>。</span>
          </li>
          <li>
            <span>
              设置<b>商店等级</b>和手上的<b>徽章</b>。如果下一回合商店会升级，打开<b>下一回合升级</b>。
            </span>
          </li>
          <li>
            <span>
              <span class="help-mouse">点击</span
              ><span class="help-touch">点</span
              >八张卡片，逐张选它显示的商品。锁定了的卡片点它的锁，已经买下的卡片选<b>已购买</b>。<b>随机</b>会填入一家示例商店。
            </span>
          </li>
          <li>
            <span>在<b>想要的目标</b>下添加想要的英雄和装备。英雄还要设置还需要几张。</span>
          </li>
          <li>
            <span>
              点<b>计算</b>。每个目标都会给出本回合达成概率最高的一步（<b>最高概率</b>）和平均花费徽章最少的一步（<b>最少徽章</b>），并在本回合该停手时提示你。
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>结果会马上显示。以范围给出的概率会在接下来几秒内收窄。</li>
        <li><b>按最佳方案重新计算</b>会假设你已经走了推荐的那一步，再算一遍。</li>
        <li><b>你的英雄</b>里列出卡包开出时你会卖掉的英雄，以及已达到神话的英雄。</li>
        <li>
          从较低商店等级锁定保留下来的卡片会标出当时的等级，<span class="help-mouse">点击</span
          ><span class="help-touch">点</span>等级可以修改。
        </li>
        <li>
          <b>查看概率</b>列出每个商店等级可能出现的商品，<RouterLink :to="HD_SHOP_PROBABILITY_PATH"
            >概率说明</RouterLink
          >解释这些数字是怎么算出来的。
        </li>
      </ul>
    </div>
  </section>

  <section id="reference" class="help-sec">
    <h2>速查</h2>
    <div class="help-grid">
      <div>
        <h3 class="help-col-h">棋盘显示</h3>
        <div class="help-rows">
          <HelpToggle label="平面" />
          <p>从正上方看地图</p>
          <HelpToggle label="反转" />
          <p>把地图翻转过来</p>
          <HelpToggle label="己方" />
          <p>隐藏敌方，方便截图</p>
          <HelpToggle label="地图信息" split />
          <p>在棋盘上显示格子编号、英雄卡片和等级、站位提示等</p>
          <HelpToggle label="赛制" menu />
          <p>不使用赛季内容对战，或加入协同英雄</p>
        </div>
      </div>
      <div>
        <h3 class="help-col-h">英雄等级</h3>
        <div class="help-rows">
          <UpgradePill :paragon="2" :refinement="1" />
          <p>点等级即可另选。</p>
          <span inert
            ><UpgradeDock><UpgradeLayerChips :lit="ATTR_PARAGON" /></UpgradeDock
          ></span>
          <p>打开地图信息的英雄卡片后，这一栏可以一次提升或拉满一整边。</p>
        </div>
        <h3 class="help-col-h">快捷键</h3>
        <div class="help-rows">
          <span><kbd>Ctrl</kbd> <kbd>K</kbd></span>
          <p>
            在任何页面搜索英雄、幻灵、神器、荣誉对决和攻略，Mac 上是
            <span class="help-keys"><kbd>⌘</kbd> <kbd>K</kbd></span>
          </p>
          <span><kbd>/</kbd></span>
          <p>也能打开搜索</p>
          <span><kbd>Alt</kbd> <kbd>L</kbd></span>
          <p>切换到下一种语言</p>
          <span><kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd></span>
          <p>在开场列表中切换到上一步或下一步</p>
          <span><kbd>Esc</kbd></span>
          <p>关闭弹窗</p>
        </div>
      </div>
      <div>
        <h3 class="help-col-h">侧边栏标签页</h3>
        <div class="help-rows">
          <span class="help-tab">竞技场</span>
          <p>五个列表：英雄、赛季、魔法配饰、地图和开场</p>
          <span class="help-tab">英雄</span>
          <p>所有英雄，可按阵营、职业和机制筛选</p>
          <span class="help-tab">赛季</span>
          <p>本赛季的幻灵和神器</p>
          <span class="help-tab">魔法配饰</span>
          <p>本赛季的魔法配饰和神话魔饰符文</p>
          <span class="help-tab">地图</span>
          <p>换一张竞技场地图，或自己画一张</p>
          <span class="help-tab">开场</span>
          <p>按顺序查看每位英雄在战斗开始时的行动，仅在竞技场页面提供</p>
          <span class="help-tab">英雄池</span>
          <p>你的英雄和等级</p>
          <span class="help-tab">荣誉对决</span>
          <p>荣誉对决的单位、灵器和装备，配有专用棋盘</p>
          <span class="help-tab">阵容</span>
          <p>保存的阵容，在<RouterLink to="/teams">阵容页面</RouterLink></p>
        </div>
      </div>
    </div>
  </section>

  <section id="tips" class="help-sec">
    <h2>小技巧</h2>
    <ul class="help-grid help-tips">
      <li>
        <IconSearch :size="18" /><span>鼠标停在英雄上，可以看到阵营、职业、射程和能量。</span>
      </li>
      <li>
        <IconChevronRight :size="18" /><span
          >打开<b>地图信息</b>并在菜单里勾选<b>站位提示</b>后，<span class="help-mouse"
            >把鼠标停在你的英雄上</span
          ><span class="help-touch">点一下你的英雄</span
          >，就能看到它为什么适合站在这里：它的技能给谁带来什么、它偏向站在哪一侧，以及更适合它的格子（用绿色框出）。</span
        >
      </li>
      <li>
        <IconChevronRight :size="18" /><span
          >按住 <b>Shift</b> 再右键，会打开浏览器自己的菜单。</span
        >
      </li>
      <li><IconChevronRight :size="18" /><span>幻灵和神器也能像英雄一样查看技能。</span></li>
      <li>
        <IconBell :size="18" /><span
          >有些英雄会在战斗前选择模式，例如顿里尔和纳兹。英雄身上的按钮会显示当前模式。<b>技能</b>开启时，箭头会变成该模式的颜色。<span
            class="help-mouse"
            >点击按钮即可切换模式。</span
          ><span class="help-touch">切换时先点英雄，再点<b>技能</b>旁边的圆形按钮。</span></span
        >
      </li>
      <li>
        <IconLink :size="18" /><span
          ><b>链接</b
          >会复制包含棋盘全部内容的链接，朋友看到的和你一模一样。<b>复制</b>和<b>下载</b>可以把棋盘存成图片。</span
        >
      </li>
      <li>
        <IconChevronRight :size="18" /><span>棋盘上弹出的英雄列表顶部，也可以切换英雄池。</span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>
          在竞技场，<span class="help-wide">标签栏右端的</span
          ><span class="help-phone">棋盘上方的</span
          >地图菜单可以载入巅峰联赛、巅峰竞技场、公会征锋和纷战争锋的地图，增益格也会一并标出。如有全图效果，可点左上角的图标查看。
        </span>
      </li>
      <li>
        <IconFilter :size="18" /><span
          ><b>攻略</b>的<RouterLink :to="guidePath('mechanics')">机制页</RouterLink
          >列出了每种机制的全部英雄、幻灵、神器和荣誉对决物品，同时选两种以上，可以看到谁全都有；选择英雄或幻灵等，可以看到其拥有的机制。</span
        >
      </li>
      <li>
        <IconGlobe :size="18" /><span
          ><RouterLink to="/skills">技能页面</RouterLink>支持 16
          种语言，除英雄外还有幻灵、神器和荣誉对决，在页面顶部的菜单里切换。</span
        >
      </li>
      <li>
        <IconImage :size="18" /><span
          ><RouterLink to="/teams">阵容页面</RouterLink
          ><span class="help-phone"
            >的 <span class="help-inline-btn"><IconMore :size="13" /></span> 菜单里</span
          >有<b>图片拼接</b>工具，可以把多张截图拼成一张。</span
        >
      </li>
      <li><IconDownload :size="18" /><span>阵容页面的每个棋盘都有自己的复制和下载按钮。</span></li>
      <li>
        <IconSave :size="18" /><span
          ><b>清除</b
          ><span class="help-phone"
            >（<span class="help-inline-btn"><IconTrash :size="13" /></span>）</span
          >会清空棋盘，但仍关联到你载入的阵容，<b>保存</b>依旧会更新它。</span
        >
      </li>
    </ul>
  </section>

  <p class="help-foot reading-meta">
    遇到问题？<button type="button" class="link-button" @click="openContact">发送反馈</button>
  </p>
</template>
