<script setup lang="ts">
import { useContactForm } from '@/composables/useContactForm'
import { useDataPopup } from '@/composables/useDataPopup'

const { open: openContact } = useContactForm()
const { open: openData } = useDataPopup()
</script>

<template>
  <article>
    <h1>개인정보</h1>
    <p>
      Stargazer에는 계정이 없으며, 사이트에서 만든 내용은 Stargazer로 전송되지 않습니다. Google
      Drive를 연결하지 않는 한 진형은 사용 중인 브라우저에만 보관됩니다.
    </p>

    <h2>브라우저에 보관되는 내용</h2>
    <p>
      보드, 저장한 진형, 로스터, 설정은 이 기기의 브라우저에 보관됩니다.
      <button type="button" class="link-button" @click="openData">데이터</button> 팝업에서 보관된
      내용을 확인하고 내보내거나 삭제할 수 있습니다.
    </p>

    <h2>Google Drive</h2>
    <p>
      Google Drive 연결은 선택 사항입니다. 연결하면 저장한 진형과 로스터를 본인의 Google Drive에
      백업하고 기기 간에 동기화합니다.
    </p>
    <ul>
      <li>
        <strong>Stargazer가 접근할 수 있는 것.</strong> 권한은 하나만 요청합니다. Google Drive에
        있는 Stargazer 자체 앱 데이터를 보고, 만들고, 삭제하는 권한입니다. 다른 파일은 보거나
        수정하거나 삭제할 수 없습니다.
      </li>
      <li>
        <strong>읽는 것.</strong> Stargazer가 만든 백업과 Google 계정의 이메일 주소입니다. 이메일
        주소는 브라우저에서만 읽으며, 어느 계정이 연결되어 있는지 알 수 있도록 "연결됨" 줄에
        표시됩니다. Stargazer로 전송되지 않으며 사이트 관리자도 볼 수 없습니다.
      </li>
      <li>
        <strong>보관하는 것.</strong> 백업 파일 두 개입니다. 하나는 저장한 진형, 하나는 로스터이며
        본인의 Drive에 앱 데이터로 보관됩니다. 이메일 주소와 마지막 동기화 기록은 브라우저에
        보관됩니다.
      </li>
      <li>
        <strong>전송 경로.</strong> 브라우저와 Google 사이에서만 직접 오갑니다. Google 계정의 어떤
        내용도 Stargazer나 다른 누구에게 전송되지 않으며, 이 백업과 동기화 외의 용도로 쓰이지
        않습니다.
      </li>
      <li>
        <strong>중단하는 방법.</strong>
        <button type="button" class="link-button" @click="openData">데이터</button> 팝업에서 "연결
        해제"를 누르면 이 브라우저가 연결을 잊고, "Drive 사본 삭제"를 누르면 Drive의 백업을 삭제하고
        Stargazer의 접근 권한을 철회합니다. Google 계정 설정에서도 언제든지 Stargazer의 접근 권한을
        제거할 수 있습니다.
      </li>
    </ul>

    <h2>문의 양식</h2>
    <p>
      문의 양식으로 보낸 메시지는 양식 전달 서비스를 거쳐 사이트 관리자에게 전달됩니다. 메시지에는
      입력한 내용만 담깁니다. 메시지 본문과, 입력했다면 이름입니다.
    </p>

    <h2>방문 집계</h2>
    <p>
      사이트를 호스팅하는 서비스가 방문 수와 방문자 수를 합계로 집계할 수 있습니다. 이 합계로는
      개인을 알 수 없습니다. 이 집계 외에 사이트 자체는 추적, 광고, 쿠키를 추가하지 않습니다.
    </p>

    <h2>문의</h2>
    <p>
      이 페이지에 관해 궁금한 점은
      <button type="button" class="link-button" @click="openContact">문의 양식</button>을 이용해
      주세요.
    </p>
  </article>
</template>
