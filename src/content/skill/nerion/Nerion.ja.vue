<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.ja.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ja.vue'
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet title-key="interaction">
        <p>
          戦闘開始時に付与される「水難」マークでも、「海葬の潮」のパッシブ効果のダメージが発生します。そのため、戦闘が本格的に始まる前に、最も後ろにいる敵を撃破できることがあります。このダメージは魔法ダメージで、クリティカルが発生することがあり、被ダメージ軽減の効果で減少します。通常はダメージの数値が表示されません。対象が生き残った場合は、戦闘が始まった時点で、受けたダメージが見えるようになります。
        </p>
        <p>
          ネルヴァは最初の行動で「水難」マークを付与します。その時点ですでに無敵状態の英雄はダメージを受けません。自身の最初の行動で無敵状態になる英雄は、そのチームがネルヴァのチームより先に行動する場合にのみダメージを免れます。どのユニットも行動しないうちから有効になっているほかの保護効果も、同じように効果を発揮します。アルナの無敵、アレクシアの「守護の光翼」、フリーレンの「防御魔法」、パンドラの箱がその例です。基本的に、セレスチアル、カタストロフ、ボイドビジターの英雄が戦闘開始時に得る保護効果は間に合います。
        </p>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
