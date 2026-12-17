<script setup lang="ts">
import LinkHeading from '@/components/ui/LinkHeading.vue'
import RunePicture from '@/components/ui/RunePicture.vue'
import WhatsNewDrivePicture from '@/components/whats-new/WhatsNewDrivePicture.vue'
import WhatsNewInteractionsPicture from '@/components/whats-new/WhatsNewInteractionsPicture.vue'
import WhatsNewJapanese from '@/components/whats-new/WhatsNewJapanese.vue'
import WhatsNewNotePicture from '@/components/whats-new/WhatsNewNotePicture.vue'
import WhatsNewSkillPagePicture from '@/components/whats-new/WhatsNewSkillPagePicture.vue'
import { whatsNewEditionDate } from '@/composables/useWhatsNew'
import { HD_INTERACTIONS_PATH, TOTO_SITE_URL } from '@/lib/guide'
import { skillPath } from '@/lib/skillPath'
import { curatedHeroName } from '@/utils/skillLabels'

const editionDate = whatsNewEditionDate('ko')
</script>

<template>
  <article>
    <h1>새 기능 · {{ editionDate }}</h1>

    <section class="whats-new-entry">
      <h2>일본어 지원</h2>
      <WhatsNewJapanese />
      <p>
        Stargazer를 이제 일본어로도 이용할 수 있습니다. 페이지 맨 위의 언어 메뉴에서 바꿀 수
        있습니다.
      </p>
    </section>

    <section class="whats-new-entry">
      <h2>Google Drive 동기화</h2>
      <RunePicture><WhatsNewDrivePicture /></RunePicture>
      <p>
        진형 페이지에서 <b>데이터</b>를 누른 뒤, 열리는 창에서 <b>Google Drive 연결</b>을
        선택하세요. 그 뒤로는 같은 창의 <b>지금 동기화</b>를 누를 때마다 저장한 진형과 로스터를 내
        Drive에 백업하고, 다른 기기에서 바꾼 내용을 가져옵니다.
      </p>
      <p>
        페이지 맨 위의 도움말 메뉴와 모든 페이지 하단에 있는 <b>데이터</b>에서 저장한 데이터를
        한곳에서 관리할 수 있습니다. 백업 파일을 내보내거나 가져오고, Google Drive를 연결하고, 이
        브라우저에 저장된 내용을 삭제할 수 있습니다.
      </p>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading to="/skills">스킬 페이지</LinkHeading>
      <RunePicture><WhatsNewSkillPagePicture /></RunePicture>
      <p>
        스킬 페이지를 전면 개편했습니다. 넓은 화면에서 더 읽기 편해졌고, <b>영웅</b> 탭으로 여전히
        빠르게 다른 영웅으로 넘어갈 수 있습니다.
      </p>
    </section>

    <section class="whats-new-entry">
      <h2>새 스킬 해설</h2>
      <p>
        Toto의
        <a :href="TOTO_SITE_URL" target="_blank" rel="noopener noreferrer">Honor Duel Lab</a>과
        협력해 영웅 24명의 스킬 페이지에 해설 34개를 새로 추가했습니다. 해설에서 다루는 메커니즘은
        모두 Toto가 직접 테스트했습니다. 그중 몇 가지를 소개합니다.
      </p>
      <div class="whats-new-guides">
        <div class="link-area">
          <LinkHeading sub :to="skillPath('ko', 'peggy')">
            {{ curatedHeroName('peggy', 'ko') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="peggy" /></RunePicture>
          <p>
            왕실 근위대원이 나타나는 위치와, 적 전열을 근위대원 쪽으로 유인하거나 근위대원이 벽을
            넘게 하는 배치를 다룹니다.
          </p>
        </div>
        <div class="link-area">
          <LinkHeading sub :to="skillPath('ko', 'thane')">
            {{ curatedHeroName('thane', 'ko') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="thane" /></RunePicture>
          <p>
            누구와 어떤 순서로 대결하는지, 각 상대와 인접한 타일 중 어디에 착지하는지를 다룹니다.
          </p>
        </div>
        <div class="link-area">
          <LinkHeading sub :to="skillPath('ko', 'evie')">
            {{ curatedHeroName('evie', 'ko') }}
          </LinkHeading>
          <RunePicture><WhatsNewNotePicture hero="evie" /></RunePicture>
          <p>
            전투 시작 시 조사하는 타일, 나머지 적을 조사하는 순서, 깃펜이 따라가는 아군을 다룹니다.
          </p>
        </div>
      </div>
    </section>

    <section class="whats-new-entry link-area">
      <LinkHeading :to="HD_INTERACTIONS_PATH">명예의 결투 상호작용</LinkHeading>
      <RunePicture><WhatsNewInteractionsPicture /></RunePicture>
      <p>
        명예의 결투 고유의 규칙에서 영웅 스킬, 장비, 아티팩트가 어떻게 작용하는지 정리했습니다.
        영웅의 스킬 페이지에서 해당 영웅의 항목으로 이동할 수 있습니다. Toto가 작성했습니다.
      </p>
    </section>
  </article>
</template>
