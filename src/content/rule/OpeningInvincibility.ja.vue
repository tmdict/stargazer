<script setup lang="ts">
import SkillRule from '@/components/skill/SkillRule.vue'
</script>

<template>
  <SkillRule name="戦闘開始時の無敵">
    <p>戦闘開始時に英雄が無敵状態または選択不可状態になるタイミングは、次の2通りです。</p>
    <ul>
      <li>
        <strong>最初のユニットが行動する前</strong
        >（ザレリヤ、ダミアンなど）：敵が最初の行動をとる時点で、英雄はすでに守られています。
      </li>
      <li>
        <strong>英雄自身の最初の行動時</strong
        >（デゼル、イフリーなど）：それより先に行動する敵の攻撃やスキルは、まだその英雄に届きます。
      </li>
    </ul>
  </SkillRule>
</template>
