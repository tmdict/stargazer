<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          ヴィラは、自身が今いるマスから最も遠い相手チームのユニットを自動的に見つけて対象にします。
        </p>
        <p>距離は六角形のマス目に沿って数え、最も遠い相手を判定します。</p>
        <p>同じ距離の相手が複数いる場合は、次のように決まります。</p>
        <ul>
          <li><strong>味方チームのヴィラ：</strong>マス番号が小さい方の相手を優先します。</li>
          <li>
            <strong>敵チームのヴィラ：</strong>マス番号が大きい方の相手を優先します（180°回転）。
          </li>
        </ul>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
