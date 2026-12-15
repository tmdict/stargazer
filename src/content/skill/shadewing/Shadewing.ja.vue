<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="dot">
        <p>
          持続ダメージとは、毒や炎上、出血など、効果が持続するデバフによるダメージやHP流失のことです。1秒ごとに繰り返しヒットするというだけでは、持続ダメージには該当しません。
        </p>
        <p>
          敵のSPゲージの下にある紫色のゲージが呪詛値を表しているので、ある効果が呪詛値に反映されるかどうかはここで確認できます。
        </p>
        <p>
          反映される効果には、デゼル自身の「血毒の羽根」、「穿つ鋭爪」で抉った傷、ミレイルの「灼骨の烈炎」、サテラの「オーバーフロー」による「燃焼」、ボニーの「衰え」、アレクシアの「守護の光翼」によるHP流失、グウィネスの「フレイムアロー」による「炎上」、リュボミルの「吸魂の冥花」があります。
        </p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="interaction">
        <p>
          デゼルが攻撃力上昇、ライフスティール、シールドを獲得できるのは、前方1マスの味方から実際にHPを奪えた場合だけです。その味方が回避した場合や、その瞬間にHPを失わない状態だった場合は、何も獲得できません。戦闘開始時のスケッギョルド、ダミアン、メイがその例です。前方1マスにいるのがシルヴィナの場合は、バフを獲得できます。シルヴィナが自身のマスを離れるのは、戦闘開始のほんの少し後だからです。
        </p>
        <p>
          スキルの効果が発動したかどうかは、デゼルの下に表示されるライフスティールと攻撃力のアイコンで確認できます。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
