<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>
          「赦さずの儀式」で味方に移されるステータスは非永続バフです。ただし、覚醒の力を解放していると戦闘終了まで持続するため、非永続バフとは見なされなくなります。
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          魔法陣が光り出した瞬間にスーパーアーマー状態だった敵は、その魔法陣の速度減少効果を受けません。魔法陣の範囲内にとどまっている限り、スーパーアーマー状態が終わった後も受けません。魔法陣の範囲から出て再び入った敵は、速度減少効果を受けます。
        </p>
        <p>
          戦闘開始時にスーパーアーマー状態になることがあるサリエや、サリエの任務カードを受け取ったばかりの英雄がその例です。メイも戦闘開始時はスーパーアーマー状態ですが、「疾雨の舞」で魔法陣の範囲から出て再び戻るため、速度減少効果を受けます。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
