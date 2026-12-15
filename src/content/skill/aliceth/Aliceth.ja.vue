<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Aliceth.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title="ターゲットの決まり方（味方）">
        <p>
          アレクシアはまず、自身と同じ横列に同じチームのユニットがいるかを確認します。同じ横列に複数いる場合は自身に最も近いユニットを対象にし、距離も同じ場合は、より左（マス番号が大きい方）にいるユニットを優先します。
        </p>
        <p>
          同じ横列に同じチームのユニットがいない場合は、自身に隣接するマスから外側へ範囲を広げながら、次の順に探します。
        </p>
        <ul>
          <li>
            <strong>1周目：</strong
            >隣接する6マス。最も前の横列から最も後ろの横列へ、左から右の順に調べます。
          </li>
          <li>
            <strong>2周目：</strong
            >2マス離れた位置の12マス。最も前の横列から最も後ろの横列へ、左から右の順に調べます。
          </li>
          <li>以降も同様です。</li>
        </ul>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.rowScan1" />
          <GridSnippet :grid-style="gridStyles.rowScan2" />
        </GridSnippetRow>
        <p>
          別の見方をすると、アレクシアは隣接するマスから外側へ範囲を広げながら、マス番号が大きい方から小さい方へ順に調べ、最初に見つかった同じチームのユニットを対象にします。
        </p>
        <p>
          アレクシアが敵チームにいる場合はこの順番が反転し、右（マス番号が小さい方）から左（マス番号が大きい方）へ調べます。
        </p>
      </SkillSnippet>
      <SkillSnippet title="ターゲットの決まり方（敵）">
        <p>
          アレクシアは、自身が今いるマスから最も遠い相手チームのユニットを自動的に見つけて対象にします。
        </p>
        <p>距離は六角形のマス目に沿って数え、最も遠い相手を判定します。</p>
        <p>同じ距離の相手が複数いる場合は、次のように決まります。</p>
        <ul>
          <li><strong>味方チームのアレクシア：</strong>マス番号が小さい方の相手を優先します。</li>
          <li>
            <strong>敵チームのアレクシア：</strong
            >マス番号が大きい方の相手を優先します（180°回転）。
          </li>
        </ul>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
