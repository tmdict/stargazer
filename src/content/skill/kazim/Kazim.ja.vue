<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.ja.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.ja.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ja.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>
          「飛翔」状態は、どのユニットも行動しないうちに始まります。そのため、どちらのチームが先に行動する場合でも、敵が最初の行動をとる時点でカジムはすでに守られています。たとえば、ゴーダンは戦闘開始時にカジムを「巨剣の闘魂」の対象に選べず、ネルヴァの「冥海の抱擁」による「水難」マークもカジムにはダメージを与えません。
        </p>
        <RuleOpeningInvincibility />
      </SkillSnippet>
    </template>
    <template #skill3>
      <SkillSnippet title-key="interaction">
        <p>
          「風の領域」による速度上昇は非永続的なステータスバフで、カジムの最初の行動と同時に効果を発揮します。そのため、シューの「授勲式」のように戦闘開始時のこうしたバフに反応する味方のスキルの条件も満たします。ただし、カジムがその味方より先に行動する場合に限ります。
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
