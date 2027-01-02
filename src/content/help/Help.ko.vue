<script setup lang="ts">
import SlIcon from '@/components/guide/sl/SlIcon.vue'
import HelpBasicsPicture from '@/components/help/HelpBasicsPicture.vue'
import HelpDuelPicture from '@/components/help/HelpDuelPicture.vue'
import HelpGenerateButton from '@/components/help/HelpGenerateButton.vue'
import HelpGeneratorPicture from '@/components/help/HelpGeneratorPicture.vue'
import HelpImportPicture from '@/components/help/HelpImportPicture.vue'
import HelpMapsPicture from '@/components/help/HelpMapsPicture.vue'
import HelpModeSwitch from '@/components/help/HelpModeSwitch.vue'
import HelpRostersPicture from '@/components/help/HelpRostersPicture.vue'
import HelpShopPicture from '@/components/help/HelpShopPicture.vue'
import HelpTeamsPicture from '@/components/help/HelpTeamsPicture.vue'
import HelpToggle from '@/components/help/HelpToggle.vue'
import HelpWwwPicture from '@/components/help/HelpWwwPicture.vue'
import IconArrowUpRight from '@/components/ui/IconArrowUpRight.vue'
import IconBell from '@/components/ui/IconBell.vue'
import IconChevronRight from '@/components/ui/IconChevronRight.vue'
import IconDownload from '@/components/ui/IconDownload.vue'
import IconFilter from '@/components/ui/IconFilter.vue'
import IconGlobe from '@/components/ui/IconGlobe.vue'
import IconHelp from '@/components/ui/IconHelp.vue'
import IconImage from '@/components/ui/IconImage.vue'
import IconImagePlus from '@/components/ui/IconImagePlus.vue'
import IconLink from '@/components/ui/IconLink.vue'
import IconMore from '@/components/ui/IconMore.vue'
import IconSave from '@/components/ui/IconSave.vue'
import IconSearch from '@/components/ui/IconSearch.vue'
import IconSwap from '@/components/ui/IconSwap.vue'
import IconTiles from '@/components/ui/IconTiles.vue'
import IconTrash from '@/components/ui/IconTrash.vue'
import UpgradeDock from '@/components/ui/UpgradeDock.vue'
import UpgradeIcon from '@/components/ui/UpgradeIcon.vue'
import UpgradeLayerChips from '@/components/ui/UpgradeLayerChips.vue'
import UpgradePill from '@/components/ui/UpgradePill.vue'
import { useContactForm } from '@/composables/useContactForm'
import { ATTR_PARAGON } from '@/lib/characters/attributes'
import {
  guidePath,
  HD_SHOP_PATH,
  HD_SHOP_PROBABILITY_PATH,
  SL_GENERATOR_PATH,
  WWW_PATH,
} from '@/lib/guide'

const { open: openContact } = useContactForm()

const SKILL = {
  hero: 'frieren',
  heroName: '프리렌',
  title: '궁극기: 일반 공격 마법',
  meta: '쿨타임: 0 · 초기 쿨타임: 0 · 스킬 범위: 전체',
  text: '프리렌이 가능한 가장 뒤의 최대한 많은 적군을 타격할 수 있는 위치로 이동해, 3칸 직사각형 범위 내 적군을 3초 동안 마법으로 공격한다.',
}
</script>

<template>
  <div class="help-top">
    <div>
      <h1 class="help-title">Stargazer 사용법</h1>
      <p class="help-intro">
        기본 사용법부터 시작하세요. 나머지 기능은 필요할 때 아래에서 찾아보면 됩니다.
      </p>
    </div>
    <HelpModeSwitch mouse="마우스" touch="터치" />
  </div>

  <section id="grid" class="help-sec">
    <h2>맵 사용하기</h2>
    <ol class="help-grid help-basics">
      <li>
        <HelpBasicsPicture kind="add" />
        <h3>영웅 추가</h3>
        <p class="help-mouse">
          빈 타일을 클릭하면 그 자리에 영웅 목록이 나타납니다. 영웅을 클릭하거나, 이름을 입력해
          영웅이 하나만 남으면 <kbd>Enter</kbd>를 누르세요. 커서가 검색창에 그대로 있으므로 계속
          입력하고 <kbd>Enter</kbd>를 눌러 영웅을 더 추가할 수 있습니다.
        </p>
        <p class="help-touch">빈 타일을 누른 뒤 아래 목록에서 영웅을 누르세요.</p>
      </li>
      <li>
        <HelpBasicsPicture kind="move" />
        <h3>이동 또는 교체</h3>
        <p class="help-mouse">
          영웅을 다른 타일로 드래그하세요. 다른 영웅 위에 놓으면 서로 자리가 바뀝니다.
        </p>
        <p class="help-touch">
          영웅을 누른 뒤 옮길 타일을 누르세요. 다른 영웅을 누르면 서로 자리가 바뀝니다.
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="remove" />
        <h3>영웅 제거</h3>
        <p class="help-mouse">
          맵에서 영웅을 클릭하거나, 영웅 목록에서 다시 클릭하세요. 이미 맵에 있는 영웅은 목록에서
          회색으로 표시됩니다.
        </p>
        <p class="help-touch">
          맵에서 영웅을 두 번 누르거나, 영웅 목록에서 다시 누르세요. 이미 맵에 있는 영웅은 목록에서
          회색으로 표시됩니다.
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="target" />
        <h3>스킬 타겟팅</h3>
        <p>
          <b>스킬</b>이 켜져 있으면 각 영웅이 어느 적을 노리는지 화살표로 표시되고, 스킬 범위가 맵에
          나타납니다. 메뉴에서 영웅이나 메아리별로, 또는 아군이나 적군 전체의 표시를 끌 수 있습니다.
          흐린 점선 화살표는 전투 시작 시 대상이 될 수 없어 제외되는 영웅을 가리킵니다.
        </p>
      </li>
      <li>
        <HelpBasicsPicture kind="skills" :skill="SKILL" />
        <h3>스킬 보기</h3>
        <p class="help-mouse">
          맵이나 영웅 목록에서 영웅을 우클릭하세요. 마우스를 올리면 진영, 직업, 사정거리가
          표시됩니다.
        </p>
        <p class="help-touch">맵이나 영웅 목록에서 영웅을 원이 다 찰 때까지 길게 누르세요.</p>
      </li>
      <li>
        <HelpBasicsPicture kind="mechanics" />
        <h3>메커니즘으로 필터링</h3>
        <p>
          영웅 목록 위의 <b>메커니즘</b>에서 <b>소환</b>이나 <b>에너지 차단</b> 같은 효과를
          선택하세요. <b>비영구 버프</b>에서 <b>전투 시작</b>처럼 더 좁힐 수 있는 항목도 있습니다.
          <span class="help-mouse"
            ><b>+</b>를 누르면 주요 메커니즘이 버튼으로 펼쳐집니다. 나머지는 마지막 버튼에서 볼 수
            있습니다.</span
          >
        </p>
      </li>
    </ol>
  </section>

  <section id="teams" class="help-sec">
    <h2>진형과 저장한 진형</h2>
    <div class="help-grid">
      <HelpTeamsPicture />
      <div class="help-side">
        <p class="help-lead">여러 전투를 한 번에 구상하고, 마음에 드는 진형을 보관하세요.</p>
        <ol class="help-steps">
          <li>
            <span>
              <b>맵</b> 수를 1~5 중에서 선택하세요. <b>최강자 리그</b>, <b>챔피언 아레나</b>,
              <b>길드 격돌</b>, <b>전란의 격돌</b>은 해당 콘텐츠의 맵을 불러옵니다.
            </span>
          </li>
          <li>
            <span>
              아레나에서처럼 각 맵을 구성하세요. 다른 맵으로 바꾸려면 맵 아래의
              <span class="help-inline-btn round neutral"><IconTiles :size="12" /></span> 버튼을
              누르세요.
              <span class="help-mouse">
                두 맵을 서로 바꾸려면
                <span class="help-inline-btn round"><IconSwap :size="10" /></span> 버튼을 다른 맵
                위로 드래그하세요.
              </span>
              <span class="help-touch">
                두 맵을 서로 바꾸려면
                <span class="help-inline-btn round"><IconSwap :size="10" /></span> 버튼을 누른 뒤
                다른 맵을 누르세요. <b>한 번 더 누르면 교체됩니다</b>라고 표시되면 한 번 더
                누르세요.
              </span>
            </span>
          </li>
          <li>
            <span>
              <b>저장</b>은 진형을 <b>저장 목록</b> 탭에 추가하거나, 불러온 진형을 갱신합니다.
              <span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴의 </span
              ><b>새로 저장</b>은 사본을 만듭니다.
            </span>
          </li>
          <li>
            <span>
              <span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴의 </span
              ><b>불러오기</b>는 저장한 진형의 한쪽 진영을 맵의 원하는 진영에 다시 배치합니다.
            </span>
          </li>
          <li>
            <span>
              <b>저장 목록</b>에서 영웅이나 메아리 이름을 입력하면 그것을 쓰는 진형을 찾을 수
              있습니다.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          <b>저장 목록</b>에서 진형 이름을 <span class="help-mouse">클릭하면</span
          ><span class="help-touch">누르면</span> 이름을 바꿀 수 있습니다.
        </li>
        <li>
          검색창 아래 목록에서 영웅이나 메아리를 선택하면 그것들을 같은 진영에 함께 쓴 진형만
          표시됩니다. 진형 이름으로도 검색할 수 있습니다.
        </li>
        <li>
          <span class="help-wide"
            ><span class="help-inline-btn"><IconImagePlus :size="13" /></span> 버튼은</span
          ><span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴의
            <b>스크린샷 가져오기</b>는</span
          >
          스크린샷에서 대전을 가져옵니다. 자세한 내용은
          <a href="#import">스크린샷으로 가져오기</a>를 참고하세요.
        </li>
        <li>
          저장한 진형은 브라우저에 보관됩니다.
          <span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴의 </span
          ><b>내보내기</b>로 백업 파일을 만들 수 있습니다.
        </li>
        <li>
          상단 <span class="help-inline-btn"><IconHelp :size="13" /></span>의 <b>데이터</b>에서는
          어느 페이지에서든 저장한 진형과 로스터를 백업할 수 있습니다.
        </li>
      </ul>
    </div>
  </section>

  <section id="rosters" class="help-sec">
    <h2>영웅 로스터</h2>
    <div class="help-grid">
      <HelpRostersPicture />
      <div class="help-side">
        <p class="help-lead">
          로스터는 보유한 영웅과 그 레벨을 담은 목록입니다. 하나를 선택하면 영웅 목록에 해당 영웅만
          표시됩니다.
        </p>
        <ol class="help-steps">
          <li>
            <span
              ><b>영웅 로스터</b> 탭에서
              <span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴의 </span
              ><b>새로 만들기</b>를 선택하세요. <span class="help-wide">연필 아이콘으로</span
              ><span class="help-phone">같은 메뉴의 <b>이름 변경</b>으로</span> 이름을 바꿀 수
              있습니다.</span
            >
          </li>
          <li>
            <span class="help-mouse">
              보유한 영웅을 클릭하거나 여러 영웅 위로 드래그하세요. 영웅 아래의
              <UpgradeIcon kind="paragon" /> 또는 <UpgradeIcon kind="refinement" />을 클릭하면
              레벨을 설정할 수 있습니다.
            </span>
            <span class="help-touch">
              보유한 영웅을 누르세요. 영웅 아래의 <UpgradeIcon kind="paragon" /> 또는
              <UpgradeIcon kind="refinement" />을 누르면 레벨을 설정할 수 있습니다.
            </span>
          </li>
          <li>
            <span>
              영웅 목록 맨 위에서 로스터를 선택하세요. 영웅이 설정한 레벨로 맵에 배치됩니다.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          <span class="help-wide">영웅 위의 버튼은</span
          ><span class="help-phone">영웅 위의 <b>강화</b> 메뉴는</span> 화면에 보이는 모든 영웅에
          적용됩니다. 일부만 바꾸려면 <b>선택</b>을 누르고 영웅을 고른 뒤 레벨을 고르세요.
        </li>
        <li><b>모든 영웅</b>을 선택하면 전체 영웅이 다시 표시됩니다.</li>
        <li>
          로스터는 브라우저에 저장됩니다.
          <span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴의 </span
          ><b>내보내기</b>와 <b>가져오기</b>로 다른 기기에 옮길 수 있습니다.
        </li>
      </ul>
    </div>
  </section>

  <section id="import" class="help-sec">
    <h2>스크린샷으로 가져오기</h2>
    <div class="help-grid">
      <HelpImportPicture />
      <div class="help-side">
        <p class="help-lead">
          영웅을 하나하나 배치하는 대신, 게임 스크린샷을 저장한 진형이나 로스터로 바꿔 보세요.
        </p>
        <h3 class="help-col-h">대전</h3>
        <ol class="help-steps">
          <li>
            <span>
              <RouterLink to="/teams"><b>진형</b> 페이지</RouterLink>에서
              <span class="help-wide"
                ><b>불러오기</b> 옆의
                <span class="help-inline-btn"><IconImagePlus :size="13" /></span> 버튼을</span
              ><span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴의
                <b>스크린샷 가져오기</b>를</span
              >
              누르세요.
            </span>
          </li>
          <li>
            <span
              >맵마다 <b>전투 데이터</b> 화면을 한 장씩 추가하세요. 두 진영의 영웅과 레벨, 메아리,
              승자를 읽습니다.</span
            >
          </li>
          <li>
            <span
              >영웅을 정확한 타일에 놓으려면 배치 화면 스크린샷도 추가하세요. 배치 화면 스크린샷만
              따로 가져오면 각 장이 한 진영이 됩니다.</span
            >
          </li>
          <li>
            <span
              >배치를 저장하지 못했다면, 대신 맵마다 일시 정지한 리플레이 스크린샷을 한 장씩
              추가하고(컴퓨터에서) 각 유닛의 시작 타일을 지정하세요.</span
            >
          </li>
          <li>
            <span
              >가져오기 기능이 확신하지 못한 항목이 맨 앞에 표시됩니다. 이를 확인한 뒤
              <b>새로 저장</b>을 누르면 대전이 새 진형으로 저장됩니다.
            </span>
          </li>
        </ol>
      </div>
      <div class="help-below">
        <h3 class="help-col-h">로스터</h3>
        <ol class="help-steps">
          <li>
            <span
              ><b>영웅 로스터</b> 탭에서 <span class="help-wide"><b>스크린샷</b>을</span
              ><span class="help-phone"
                ><span class="help-inline-btn"><IconImagePlus :size="13" /></span> 버튼을</span
              >
              누르세요.</span
            >
          </li>
          <li>
            <span
              ><b>영웅의 전당</b>에서 찍은 영웅 스크린샷을 추가하세요. 몇 장이든 괜찮지만, 모든
              영웅이 적어도 한 장에 잘리지 않고 나와야 합니다.</span
            >
          </li>
          <li>
            <span
              >확신하지 못한 영웅을 확인한 뒤 <b>새 로스터로 저장</b>을 누르세요. 저장한 로스터가
              바로 선택됩니다.</span
            >
          </li>
        </ol>
        <ul class="help-notes reading-secondary">
          <li>
            <a href="#www">누가 이길까?</a>도 스크린샷을 가져옵니다. 최강자 리그 토너먼트 대진
            화면을 읽습니다.
          </li>
          <li>가져오기 창 어디에나 스크린샷을 붙여 넣을 수 있습니다.</li>
          <li>잘라낸 스크린샷도, 휴대폰 화면 전체를 찍은 스크린샷도 인식됩니다.</li>
          <li>스크린샷은 가로 400픽셀 이상이어야 합니다.</li>
          <li>스크린샷은 기기 밖으로 나가지 않습니다.</li>
          <li>
            영웅을 수정하면 가져오기 기능이 이 기기에서 그 영웅을 기억합니다. 확인 영역 아래의
            초기화 링크로 학습한 내용을 지울 수 있습니다.
          </li>
          <li>대전 화면은 게임 언어가 영어일 때만 테스트했습니다.</li>
        </ul>
      </div>
    </div>
  </section>

  <section id="maps" class="help-sec">
    <h2>맵 에디터</h2>
    <div class="help-grid">
      <HelpMapsPicture />
      <div class="help-side">
        <p class="help-lead">아레나의 타일을 바꾸거나 나만의 맵을 직접 그려 보세요.</p>
        <ol class="help-steps">
          <li>
            <span
              >아레나에서 <b>아레나</b> 탭의 <b>맵</b> 목록으로 이동해 <b>타일 편집</b>을
              켜세요.</span
            >
          </li>
          <li>
            <span>
              타일 종류를 선택하세요: <b>빈 타일</b>, <b>아군 타일</b>, <b>적군 타일</b>,
              <b>장애물</b>, <b>파괴 가능</b>.
            </span>
          </li>
          <li>
            <span class="help-mouse">
              타일을 클릭해 칠하거나, 버튼을 누른 채 여러 타일 위로 드래그하세요.
            </span>
            <span class="help-touch">칠할 타일을 하나씩 누르세요.</span>
          </li>
          <li>
            <span><b>타일 편집</b>을 끄면 다시 영웅을 배치할 수 있습니다.</span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>영웅이 있는 타일을 칠하면 그 영웅은 제거됩니다.</li>
        <li>
          <b>채우기</b>는 모든 타일을 선택한 종류로 칠합니다. <b>지우기</b>는 아레나를 원래 상태로
          되돌립니다. 둘 다 모든 영웅을 제거합니다.
        </li>
        <li>
          버프 브러시는 아군 또는 적군 타일에 버프를 놓고, <b>버프 없음</b>은 버프를 없앱니다.
          버프가 있는 타일을 동시에 <b>히든 구역</b>으로 만들 수도 있습니다.
        </li>
        <li>공유 링크에는 편집한 맵이 그대로 담깁니다.</li>
      </ul>
    </div>
  </section>

  <section id="generator" class="help-sec">
    <h2>PvP 조합 생성기</h2>
    <div class="help-grid">
      <HelpGeneratorPicture />
      <div class="help-side">
        <p class="help-lead">
          내 영웅으로 맵 1~5개짜리 매치(최강자 리그와 챔피언 아레나 포함)의 각 맵에 팀을 하나씩 짜
          줍니다. 팀은 플레이어들이 기록한 전투에서 골라냅니다.
        </p>
        <ol class="help-steps">
          <li>
            <span>
              <b>가이드</b>에서 <RouterLink :to="SL_GENERATOR_PATH">PvP 조합 생성기</RouterLink>를
              여세요.
            </span>
          </li>
          <li>
            <span>
              <span class="help-wide"
                ><b>로스터</b> 옆에서 로스터를 고르거나, <b>스크린샷</b>으로 새로 만드세요. </span
              ><span class="help-phone"
                >페이지 위쪽에서 로스터를 고르거나,
                <span class="help-inline-btn"><IconImagePlus :size="13" /></span> 버튼으로 새로
                만드세요.
              </span>
              <b>모든 영웅</b>은 모든 영웅을 최대로 강화한 상태로 씁니다.
            </span>
          </li>
          <li>
            <span class="help-mouse">
              영웅을 클릭해 넣거나 빼고, 여러 영웅 위로 드래그할 수도 있습니다. 영웅 아래의
              <UpgradeIcon kind="paragon" /> 또는 <UpgradeIcon kind="refinement" />을 클릭하면
              레벨을 설정할 수 있습니다. 바꾼 내용은 로스터에 바로 저장됩니다.
              <b>모든 영웅</b>에서는 무언가를 바꾸면 <b>저장</b>이 나타나 화면의 영웅을 새 로스터로
              저장하며,
              <span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴의 </span
              ><b>내보내기</b>는 이 영웅들을 다운로드합니다.
            </span>
            <span class="help-touch">
              영웅을 눌러 넣거나 빼고, 영웅 아래의 <UpgradeIcon kind="paragon" /> 또는
              <UpgradeIcon kind="refinement" />을 눌러 레벨을 설정하세요. 바꾼 내용은 로스터에 바로
              저장됩니다. <b>모든 영웅</b>에서는 무언가를 바꾸면 <b>저장</b>이 나타나 화면의 영웅을
              새 로스터로 저장하며,
              <span class="help-phone"
                ><span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴의 </span
              ><b>내보내기</b>는 이 영웅들을 다운로드합니다.
            </span>
          </li>
          <li>
            <span>
              <b>맵</b> 수를 고른 뒤 <RouterLink to="/teams">진형 페이지</RouterLink>처럼 맵을
              고르고 <b>생성</b>을 누르세요. <b>최강자 리그</b>, <b>챔피언 아레나</b>,
              <b>길드 격돌</b>, <b>전란의 격돌</b>은 해당 콘텐츠의 맵을 쓰고, <b>기본</b>은 모든
              보드에 맵 1을 씁니다.
            </span>
          </li>
          <li>
            <span>
              결과는 영웅 목록 위에 나옵니다. 맵마다 팀이 하나씩 각자 다른 메아리를 들고, 같은
              영웅은 한 번만 씁니다. <b>진형에서 열기</b>를 누르면 진형 페이지에서 새 진형으로
              열리고, 바로 저장할 수 있습니다.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          아레나와 진형 페이지의
          <HelpGenerateButton /> 버튼은 로스터로 아군 보드를 한 번에 채웁니다.
          <span class="help-wide"
            >옆의 <span class="help-inline-btn"><IconArrowUpRight :size="13" /></span>은</span
          ><span class="help-phone"
            ><span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴의
            <b>PvP 조합 생성기에서 열기</b>는</span
          >
          같은 보드(맵 에디터의 맵 포함)로 이 페이지를 엽니다.
        </li>
        <li>
          <span class="help-wide"><b>생성</b> 옆의 </span
          ><span class="help-phone">영웅 목록 위의 </span>
          <UpgradeIcon kind="paragon" before-level />0+에서 팀에 쓸 최소 파라곤을 정합니다. 그보다
          낮은 영웅은 세트에서 빠지지만 로스터에는 그대로 남습니다.
        </li>
        <li>
          각 맵 아래의 <SlIcon name="games" class="inline-icon" /> 숫자는 모든 맵에서 기록된 이 팀
          조합의 전투 수입니다.
        </li>
        <li>
          <SlIcon name="lock" class="inline-icon" /> 표시 옆의 영웅은 바뀌지 않는 핵심 영웅입니다.
          <SlIcon name="swap" class="inline-icon" /> 표시 옆에는 같은 조합의 기록된 팀에서 나온
          교체가 나옵니다. 세트에서 쓰지 않은 내 영웅으로, 왼쪽의 영웅 하나나 두 영웅을 오른쪽의
          아무 후보로 바꿀 수 있으며 더 좋은 후보부터 표시됩니다.
        </li>
        <li>
          <b>작동 방식</b>에서 세트를 기록에서 어떻게 고르는지, 승리 확률을 어떻게 계산하는지 볼 수
          있습니다.
        </li>
        <li>
          페이지 제목 옆의 <b>데이터 안내</b>에서 팀이 어느 시즌 기록에서 나왔고 몇 판의 전투를
          바탕으로 하는지 볼 수 있습니다.
        </li>
      </ul>
    </div>
  </section>

  <section id="www" class="help-sec">
    <h2>누가 이길까?</h2>
    <div class="help-grid">
      <HelpWwwPicture />
      <div class="help-side">
        <p class="help-lead">
          최강자 리그 팀 두 개를 구성하면 어느 쪽이 이길지, 그 이유와 함께 알려 줍니다.
        </p>
        <ol class="help-steps">
          <li>
            <span>
              <b>가이드</b>에서 <RouterLink :to="WWW_PATH">누가 이길까?</RouterLink>를 여세요.
              처음에는 한 경기로 시작합니다. <b>경기 추가</b>로 최강자 리그 매치의 다섯 경기까지
              늘릴 수 있습니다.
            </span>
          </li>
          <li>
            <span class="help-mouse">
              빈 자리를 클릭한 뒤 열리는 목록에서 영웅을 고르세요. 팀의 빈 자리가 차례로 채워집니다.
              자리에 있는 영웅을 클릭하면 뺄 수 있습니다.
            </span>
            <span class="help-touch">
              자리를 누른 뒤 목록에서 영웅을 누르세요. 자리에 있는 영웅을 누르면 뺄 수 있습니다.
            </span>
          </li>
          <li>
            <span>
              팀 맨 바깥쪽의 둥근 자리를 <span class="help-mouse">클릭하면</span
              ><span class="help-touch">누르면</span> 메아리를 고를 수 있습니다. 팬텀은 영웅 구성에
              따라 정해집니다.
            </span>
          </li>
          <li>
            <span>
              각 영웅 아래의 <UpgradeIcon kind="paragon" />와 <UpgradeIcon kind="refinement" />로
              레벨을 정하거나, <span class="help-wide">팀의</span
              ><span class="help-phone">위쪽의</span> <b>강화</b> 메뉴로 팀 전체를 한 번에 정하세요.
              A 팀 영웅은 내 로스터의 레벨로, B 팀 영웅은 최대로 강화한 상태로 들어갑니다.
            </span>
          </li>
          <li>
            <span>
              <b>승자 예측</b>을 누르세요. <b>이유</b>는 승률을 영웅, 상성, 메아리, 강화로 나눠 보여
              줍니다. 줄을 <span class="help-mouse">클릭하면</span
              ><span class="help-touch">누르면</span> 자세한 내용이 나옵니다.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          경기가 둘 이상이면 실제 게임처럼 한 팀이 모든 경기에 걸쳐 영웅과 메아리를 한 번씩만 쓸 수
          있어서, 이미 쓴 것은 목록에서 빠집니다. 결과에는 A 팀이 경기의 절반 넘게 이길 확률과
          경기마다 버튼이 나옵니다. 경기를 고르면 그 경기의 이유를 볼 수 있습니다. 경기 이름 옆의
          ×는 그 경기를 제거합니다.
        </li>
        <li>
          <span class="help-wide"><b>스크린샷</b>은</span
          ><span class="help-phone"
            ><span class="help-inline-btn"><IconImagePlus :size="13" /></span> 버튼은</span
          >
          최강자 리그 토너먼트 대진 화면으로 다섯 경기를 모두 채웁니다. 한 장이면 되고, 스크롤하며
          여러 장을 찍어도 됩니다. 다만 모든 팀의 카드가 적어도 한 장에 잘리지 않고 나와야 합니다.
        </li>
        <li>
          팀의 영웅이 다섯보다 적어도 됩니다. 빈 자리마다 기록된 영웅 중 가장 약한 영웅보다 약하고
          강화가 없는 것으로 계산합니다.
        </li>
        <li>
          판정 옆의 표시는 기록이 적은 영웅처럼 기록이 부족한 곳을 알려 줍니다. 그런 영웅은 보통
          수준에 가깝게 계산합니다.
        </li>
        <li>
          <b>진영 교체</b>는 두 팀을 맞바꾸고, <b>지우기</b>는 모든 경기를 비웁니다.<span
            class="help-phone"
          >
            둘 다 <span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴에
            있습니다.</span
          >
        </li>
      </ul>
    </div>
  </section>

  <section id="hd-board" class="help-sec">
    <h2>명예의 결투 맵</h2>
    <div class="help-grid">
      <HelpDuelPicture />
      <div class="help-side">
        <p class="help-lead">
          명예의 결투 진형을 짜 보세요. 영웅과 체험 유닛을 배치하고 등급과 장비, 양 진영의
          아티팩트를 정할 수 있습니다.
        </p>
        <ol class="help-steps">
          <li>
            <span>
              아레나에서 <b>명예의 결투</b> 탭을 여세요. 맵이 명예의 결투 전용 맵으로 바뀌며, 아레나
              맵은 그대로 남아 있습니다. <span class="help-wide">탭 오른쪽 끝의</span
              ><span class="help-phone">보드 위의</span> 메뉴에서 사용할 맵을 고르세요.
            </span>
          </li>
          <li>
            <span class="help-mouse">
              <b>유닛</b>에서 유닛을 클릭하면 배치됩니다. 빈 타일을 클릭하고 그 자리에 나타나는
              목록에서 골라도 됩니다. 목록 위의 <b>상점</b>과 <b>체험</b>으로 어떤 유닛을 볼지
              정합니다.
            </span>
            <span class="help-touch">빈 타일을 누른 뒤 <b>유닛</b>에서 유닛을 누르세요.</span>
          </li>
          <li>
            <span class="help-mouse">
              배치한 영웅에 마우스를 올리면 버튼 세 개가 나타납니다. 왼쪽 위의 <b>+</b>로 장비를
              달고, 오른쪽 위의 <b>체</b>로 일반 영웅과 체험 영웅을 서로 바꾸고, 왼쪽 아래의 등급
              글자(예: <b>에</b>)로 등급을 차례로 바꿉니다.
            </span>
            <span class="help-touch">
              배치한 영웅을 누르면 그 위에 버튼 세 개가 나타납니다. 등급 글자(예: <b>에</b>)로
              등급을 차례로 바꾸고, <b>+</b>로 장비를 달고, <b>체</b>로 일반 영웅과 체험 영웅을 서로
              바꿉니다.
            </span>
          </li>
          <li>
            <span>
              <b>아티팩트</b>에서 아티팩트를 <span class="help-mouse">클릭하면</span
              ><span class="help-touch">누르면</span> 아군에 장착되고, 하나를 더 고르면 적군에
              장착됩니다. 맵 위의 아티팩트를 <span class="help-mouse">클릭하면</span
              ><span class="help-touch">누르면</span> 다른 것으로 바꾸거나 레벨을 정할 수 있습니다.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>
          한 진영에는 같은 영웅을 일반 영웅으로 한 명, 체험 영웅으로 여러 명 둘 수 있습니다. 반신과
          악마 영웅, 몬스터는 체험 카드로만 얻을 수 있어서 <b>체</b>가 항상 켜져 있습니다.
        </li>
        <li>
          한 진영의 같은 영웅끼리는 장비 하나를 함께 씁니다.
          <span class="help-mouse"><b>장비</b>의 장비를 영웅에게 드래그해도 됩니다.</span>
        </li>
        <li>
          아티팩트 옆의 표시는 그 진영의
          <RouterLink :to="guidePath('factions')">동일 진영 버프</RouterLink>를 보여 줍니다.
        </li>
        <li>
          <span class="help-mouse">
            장비나 아티팩트에 마우스를 올리면 효과가 표시됩니다. 유닛을 우클릭하면 스킬을 볼 수
            있으며, 몬스터도 마찬가지입니다.
          </span>
          <span class="help-touch">
            유닛을 길게 누르면 스킬을 볼 수 있으며, 몬스터도 마찬가지입니다.
          </span>
        </li>
        <li><b>맵 정보</b>에서 영웅 카드를 켜면 맵 아래의 카드에도 같은 버튼 세 개가 있습니다.</li>
        <li><b>링크</b>, <b>복사</b>, <b>다운로드</b>는 아레나 맵에서와 똑같이 쓸 수 있습니다.</li>
      </ul>
    </div>
  </section>

  <section id="hd-shop" class="help-sec">
    <h2>명예의 결투 상점 계산기</h2>
    <div class="help-grid">
      <HelpShopPicture />
      <div class="help-side">
        <p class="help-lead">
          지금 보이는 명예의 결투 상점과 찾는 목표를 입력하면 먼저 무엇을 할지 알려 줍니다.
        </p>
        <ol class="help-steps">
          <li>
            <span>
              <b>가이드</b>에서 <RouterLink :to="HD_SHOP_PATH">상점 계산기</RouterLink>를 여세요.
            </span>
          </li>
          <li>
            <span>
              <b>상점 레벨</b>과 가진 <b>휘장</b>을 입력하세요. 다음 라운드에 상점 레벨이 오르면
              <b>다음 라운드에 레벨 상승</b>을 켜세요.
            </span>
          </li>
          <li>
            <span>
              카드 여덟 장을 하나씩 <span class="help-mouse">클릭해</span
              ><span class="help-touch">눌러</span> 상품을 정하세요. 잠근 카드는 자물쇠를 누르고,
              이미 산 카드는 <b>구매함</b>을 고르세요. <b>무작위</b>는 예시 상점을 채워 줍니다.
            </span>
          </li>
          <li>
            <span>
              <b>찾는 목표</b>에 원하는 영웅과 장비를 추가하세요. 영웅은 몇 장이 더 필요한지도
              정합니다.
            </span>
          </li>
          <li>
            <span>
              <b>계산</b>을 누르세요. 목표마다 이번 라운드에 완성할 확률이 가장 높은 수(<b
                >최고 확률</b
              >)와 평균 휘장이 가장 적게 드는 수(<b>최소 휘장</b>)를 보여 주고, 이번 라운드는 멈추는
              편이 나으면 그렇게 알려 줍니다.
            </span>
          </li>
        </ol>
      </div>
      <ul class="help-notes reading-secondary">
        <li>결과는 바로 나옵니다. 범위로 표시된 확률은 몇 초에 걸쳐 좁혀집니다.</li>
        <li><b>최선의 수로 다시 계산</b>은 추천한 수를 둔 것으로 보고 다시 계산합니다.</li>
        <li><b>내 영웅</b>에는 팩에서 나오면 판매할 영웅과 이미 신화 등급인 영웅을 넣습니다.</li>
        <li>
          낮은 상점 레벨에서 잠가 둔 카드에는 그 레벨이 표시됩니다. 레벨을
          <span class="help-mouse">클릭하면</span><span class="help-touch">누르면</span> 바꿀 수
          있습니다.
        </li>
        <li>
          <b>확률 보기</b>는 상점 레벨별로 나올 수 있는 상품을 보여 주고,
          <RouterLink :to="HD_SHOP_PROBABILITY_PATH">확률 설명</RouterLink>은 계산 방법을
          설명합니다.
        </li>
      </ul>
    </div>
  </section>

  <section id="reference" class="help-sec">
    <h2>빠른 참조</h2>
    <div class="help-grid">
      <div>
        <h3 class="help-col-h">맵 표시</h3>
        <div class="help-rows">
          <HelpToggle label="평면" />
          <p>맵을 바로 위에서 내려다봅니다</p>
          <HelpToggle label="반전" />
          <p>맵을 뒤집습니다</p>
          <HelpToggle label="아군" />
          <p>적군 진영을 숨깁니다. 스크린샷을 찍을 때 유용합니다</p>
          <HelpToggle label="맵 정보" split />
          <p>맵에 타일 번호, 영웅 카드와 레벨, 배치 팁 등을 표시합니다</p>
          <HelpToggle label="대전 방식" menu />
          <p>시즌 콘텐츠 없이 플레이하거나 협력 영웅을 추가합니다</p>
        </div>
      </div>
      <div>
        <h3 class="help-col-h">영웅 레벨</h3>
        <div class="help-rows">
          <UpgradePill :paragon="2" :refinement="1" />
          <p>
            <span class="help-mouse">레벨을 클릭하면 다른 레벨을 고를 수 있습니다.</span>
            <span class="help-touch">레벨을 누르면 다른 레벨을 고를 수 있습니다.</span>
          </p>
          <span inert
            ><UpgradeDock><UpgradeLayerChips :lit="ATTR_PARAGON" /></UpgradeDock
          ></span>
          <p>
            맵 정보의 영웅 카드가 켜져 있으면, 이 버튼들로 한쪽 진영의 영웅 레벨을 한꺼번에 올리거나
            최대로 설정할 수 있습니다
          </p>
        </div>
        <h3 class="help-col-h">키보드</h3>
        <div class="help-rows">
          <span><kbd>Ctrl</kbd> <kbd>K</kbd></span>
          <p>
            어느 페이지에서나 영웅, 팬텀, 메아리, 명예의 결투, 가이드를 검색합니다. Mac에서는
            <span class="help-keys"><kbd>⌘</kbd> <kbd>K</kbd>입니다.</span>
          </p>
          <span><kbd>/</kbd></span>
          <p>검색을 여는 또 다른 방법입니다</p>
          <span><kbd>Alt</kbd> <kbd>L</kbd></span>
          <p>다음 언어로 전환합니다</p>
          <span><kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd></span>
          <p>전투 시작 목록에서 이전 또는 다음 단계로 이동합니다</p>
          <span><kbd>Esc</kbd></span>
          <p>팝업을 닫습니다</p>
        </div>
      </div>
      <div>
        <h3 class="help-col-h">사이드 패널 탭</h3>
        <div class="help-rows">
          <span class="help-tab">아레나</span>
          <p>영웅, 시즌, 주문석, 맵, 전투 시작의 다섯 가지 목록</p>
          <span class="help-tab">영웅</span>
          <p>모든 영웅과 진영, 직업, 메커니즘 필터</p>
          <span class="help-tab">시즌</span>
          <p>이번 시즌의 팬텀과 메아리</p>
          <span class="help-tab">주문석</span>
          <p>이번 시즌의 주문석과 신화 주문석 룬</p>
          <span class="help-tab">맵</span>
          <p>다른 아레나를 선택하거나 직접 그립니다</p>
          <span class="help-tab">전투 시작</span>
          <p>전투 시작 시 각 영웅의 행동을 순서대로 보여줍니다 (아레나 페이지 전용)</p>
          <span class="help-tab">영웅 로스터</span>
          <p>보유한 영웅과 레벨</p>
          <span class="help-tab">명예의 결투</span>
          <p>명예의 결투의 유닛, 아티팩트, 장비와 전용 맵</p>
          <span class="help-tab">저장 목록</span>
          <p><RouterLink to="/teams">진형 페이지</RouterLink>에 있는 저장한 진형</p>
        </div>
      </div>
    </div>
  </section>

  <section id="tips" class="help-sec">
    <h2>팁과 요령</h2>
    <ul class="help-grid help-tips">
      <li>
        <IconSearch :size="18" />
        <span>영웅에 마우스를 올리면 진영, 직업, 사정거리, 에너지가 표시됩니다.</span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>
          <b>맵 정보</b>를 켜고 메뉴에서 <b>배치 팁</b>을 체크한 뒤
          <span class="help-mouse">내 영웅에 마우스를 올리면</span
          ><span class="help-touch">내 영웅을 누르면</span> 그 자리가 왜 좋은지 알려 줍니다. 스킬이
          누구에게 무엇을 주는지, 앞과 뒤 중 어느 쪽에 서려 하는지, 더 잘 맞는 타일이 있다면 초록색
          테두리로 보여 줍니다.
        </span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span><b>Shift</b>를 누른 채 우클릭하면 브라우저의 기본 메뉴가 열립니다.</span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>팬텀과 메아리도 영웅과 같은 방법으로 스킬을 볼 수 있습니다.</span>
      </li>
      <li>
        <IconBell :size="18" />
        <span>
          던릴과 나츠처럼 전투 전에 모드를 고르는 영웅이 있습니다. 영웅 위의 버튼이 현재 모드를 보여
          줍니다. <b>스킬</b>이 켜져 있으면 화살표도 그 모드의 색으로 바뀝니다.
          <span class="help-mouse">버튼을 클릭하면 모드가 바뀝니다.</span>
          <span class="help-touch"
            >영웅을 누른 뒤 <b>스킬</b> 옆의 동그란 버튼을 누르면 모드가 바뀝니다.</span
          >
        </span>
      </li>
      <li>
        <IconLink :size="18" />
        <span>
          <b>링크</b>는 맵의 모든 내용을 담은 링크를 복사하므로, 친구도 똑같은 화면을 볼 수
          있습니다. <b>복사</b>와 <b>다운로드</b>는 맵을 이미지로 저장합니다.
        </span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>팝업 영웅 목록 맨 위에도 로스터 메뉴가 있습니다.</span>
      </li>
      <li>
        <IconChevronRight :size="18" />
        <span>
          아레나에서 <span class="help-wide">탭 오른쪽 끝의</span
          ><span class="help-phone">보드 위의</span> 맵 메뉴를 쓰면 최강자 리그, 챔피언 아레나, 길드
          격돌, 전란의 격돌의 맵을 버프 타일과 함께 불러옵니다. 맵 전체에 적용되는 효과가 있으면
          왼쪽 위 아이콘에서 볼 수 있습니다.
        </span>
      </li>
      <li>
        <IconFilter :size="18" />
        <span>
          <b>가이드</b>의 <RouterLink :to="guidePath('mechanics')">메커니즘 페이지</RouterLink>에서
          메커니즘별 영웅, 팬텀, 메아리, 명예의 결투 아이템을 모두 볼 수 있습니다. 둘 이상을
          선택하면 모두 가진 대상이, 영웅이나 팬텀 등을 선택하면 그 메커니즘이 표시됩니다.
        </span>
      </li>
      <li>
        <IconGlobe :size="18" />
        <span
          ><RouterLink to="/skills">스킬 페이지</RouterLink>는 영웅은 물론 팬텀, 메아리, 명예의
          결투까지 16개 언어로 읽을 수 있습니다. 페이지 위쪽의 메뉴를 이용하세요.</span
        >
      </li>
      <li>
        <IconImage :size="18" />
        <span
          ><RouterLink to="/teams">진형 페이지</RouterLink
          ><span class="help-phone"
            >의 <span class="help-inline-btn"><IconMore :size="13" /></span> 메뉴</span
          >에는 스크린샷 여러 장을 한 장으로 합치는 <b>이미지 이어 붙이기</b>가 있습니다.</span
        >
      </li>
      <li>
        <IconDownload :size="18" />
        <span>진형 페이지에서는 맵마다 복사와 다운로드 버튼이 따로 있습니다.</span>
      </li>
      <li>
        <IconSave :size="18" />
        <span>
          <b>지우기</b
          ><span class="help-phone"
            >(<span class="help-inline-btn"><IconTrash :size="13" /></span>)</span
          >는 맵을 비우지만 불러온 진형은 유지하므로, <b>저장</b>하면 그 진형이 갱신됩니다.
        </span>
      </li>
    </ul>
  </section>

  <p class="help-foot reading-meta">
    문제가 있나요?
    <button type="button" class="link-button" @click="openContact">의견 보내기</button>
  </p>
</template>
