<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="interaction">
        <p>
          ディアグレスの通常攻撃には、左手で打つモーションと杖で打つモーションの2種類があります。杖のモーションのほうが攻撃後の隙が短いとみられるため、育成状況と速度が同じディアグレス同士では、杖のモーションで攻撃した側が最初の必殺技を先に発動します。
        </p>
        <p>双方が同じモーションの場合は、攻撃側のディアグレスが先に発動します。</p>
        <p>
          距離と配置も影響します。最初の通常攻撃が当たるタイミングが変わり、それに伴って獲得するSPも変わるためです。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
