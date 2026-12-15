<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Galahad.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>ガラハッドの残像は召喚ユニットとして扱われます。</p>
      </SkillSnippet>
    </template>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>
          拘束された対象が失うHPは、ダメージではなくHP流失です。そのため、シールド、物理・魔法防御、被ダメージ軽減では減らせません。
        </p>
        <p>
          拘束とHP流失は別々の効果です。拘束を受けない対象でも、HPは失います。たとえば、シールドによってスーパーアーマー状態になっているティラヤがこれにあたります。
        </p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="guide-targeting">
        <p>
          ガラハッドは、自身に隣接するマスから外側へ範囲を広げながら同じチームのユニットを探し、より後ろにいるユニットを優先します。同じ横列に複数いる場合は、右（マス番号が小さい方）にいるユニットを優先します。
        </p>
        <ul>
          <li>
            <strong>1周目：</strong
            >隣接する6マス。最も後ろの横列から最も前の横列へ、右から左（マス番号が小さい方から）の順に調べます。
          </li>
          <li>
            <strong>2周目：</strong
            >2マス離れた位置の12マス。最も後ろの横列から最も前の横列へ、右から左（マス番号が小さい方から）の順に調べます。
          </li>
          <li>以降も同様です。</li>
        </ul>
        <p>
          ガラハッドが敵チームにいる場合は、同じチームのユニットのうちマス番号が大きい方を優先します（180°回転）。
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>
          ガラハッドが対象にするのは英雄本体だけです。プルーストの幻影や、エリア&amp;ライラのライラ（双子のうちピンクの方）のような召喚ユニットや分身は飛ばします。
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="summon">
        <p>マークした味方の残像は召喚ユニットとして扱われます。</p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="interaction">
        <p>
          マーリンによるバフには、チームの残響によるバフも含まれます。安定状態の間、ガラハッドは強制移動の効果を受けません。たとえば、ナーラの「クルーエルチェイン」で引き寄せられることはありません。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
