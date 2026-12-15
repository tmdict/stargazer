<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet title-key="guide-targeting">
        <p>
          ドレアルは、自身が今いるマスから最も遠い同じチームのユニットを自動的に見つけて対象にします。
        </p>
        <p>
          距離は六角形のマス目に沿って数え、最も遠い同じチームのユニットを判定します。ドレアル自身は対象になりません。
        </p>
        <p>同じ距離のユニットが複数いる場合は、次のように決まります。</p>
        <ul>
          <li><strong>味方チームのドレアル：</strong>マス番号が小さい方のユニットを優先します。</li>
          <li>
            <strong>敵チームのドレアル：</strong
            >マス番号が大きい方のユニットを優先します（180°回転）。
          </li>
        </ul>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
