// 강서 힐스테이트 설비노트 - 오프라인 지원 서비스 워커
// 범위: self.registration.scope (GitHub Pages에서는 /저장소이름/)
// v1: 첫 배포. index.html·manifest·아이콘을 캐시해 오프라인에서도 앱 껍데기를 연다.
//     HTML과 firebase-config.js는 네트워크 우선(최신 설정 반영), 나머지는 캐시 우선.
// v2: Firebase(wnote-eadad) 실시간 연결 설정 반영 · 컬렉션 field_worklog_works.
// v3: 첫 실행 이름 모달, 쉬운 화면(16px+·큰 버튼), 보관(숨김), 동시 수정 병합,
//     사진 썸네일 분리 저장(320px 썸네일 + 크게 보기용 별도 문서), 고화질 토글.
// v4: PDF 도면 업로드(Cloudflare R2 + Firestore pdfs), R2 고화질 원본 사진(fullUrl),
//     라이트박스 원본 크게 보기 링크.
// v5: 백업에 PDF 메타 포함 · R2 사진 복원 링크 보존 · pdfs 구독 일시오류 폴백 방지.
// v6: 폴더식 첫 화면(팀 공유 폴더: field_worklog_works/__folders_config__),
//     폴더 관리(추가·이름 수정·양식 변경·순서·숨김), 작업 글/자료 글 양식 분리,
//     전체 검색 폴더 배지, HEIC 안내 문구.
// v7: 목록 게시판화 — 0개 항목(사진 0장·PDF 0개·공정 0·공구 0) 숨김,
//     제목 아래 메모 첫 줄 미리보기, 폴더 안에서는 중복 유형 배지 생략.
//     폴더 관리 관리자 번호(PIN) 잠금(SHA-256 해시 + 폴백 해시, 탭 세션 유지).
// v8: 보관(숨김) → 삭제 문구·동선 정리(소프트 삭제는 archived: true 그대로),
//     삭제 확인 모달·삭제한 글 보기·복구하기.
// v9: 초간단 게시판 — 공정·필요 공구·사진 태그 선택기 제거(기존 데이터 필드는 보존),
//     '폴더' → '게시판' 용어 통일, 제목·위치·내용·사진·PDF·삭제만 남긴 둥근 글쓰기 화면,
//     본문 내용 속 유튜브 링크 자동 임베드(바로 재생, 중복 1회·최대 5개).
// v10: 하단 고정 액션 바 제거(본문의 사진·파일 버튼과 중복), PDF 첨부 → '파일 첨부'
//      점선 '파일 올리기' 박스 1개로 단순화(현재 PDF 지원 · 최대 25MB),
//      내용 placeholder에 유튜브 링크 안내 추가.
// v11: 홈 초간단 정리 — 모바일 상단 헤더 2줄 배치(앱 이름 안 잘림),
//      게시판 카드의 글·사진/글·사진·PDF 배지 제거, 홈 아래 '＋ 새 게시판 만들기' 버튼 제거(게시판 관리 모달에 유지),
//      로고를 강서 힐스테이트 버건디(#6e1e1b) 필기체 H 마크로 교체(헤더·잠금·이름 모달 + icon-192/512.png).
// v12: 아이콘 캐시 우회를 위해 H 마크 파일명을 hillstate-192/512.png로 새로 배포,
//      글·사진 / 글·사진·PDF 게시판 양식 구분 제거 — 모든 게시판에서 글·사진·PDF를 함께 올림.
// v13: '해야할 일' 게시판 추가(✅, id: todo) — 월간 달력(이전/다음 달·오늘, 날짜 탭 필터,
//      하루/기간 막대·점 표시), '＋ 할 일 추가' 시트(내용·날짜·종료일·메모),
//      완료 체크박스(status open↔done) · 전체/미완료/완료 필터. 저장은 기존 field_worklog_works
//      문서(category:'todo', workDate=시작일, assignee=종료일, note=메모, status) 그대로라 규칙 변경 없음.
// v14: '해야할 일' 추가/수정 시트의 날짜 입력(date 2칸)을 시트 안의 한 달력(원캘린더)으로 —
//      첫 날 톡=임시 시작일, 같은 날 한 번 더 톡=당일, 다른 날 톡=빠른 날~늦은 날 기간 연결,
//      확정 뒤 다른 날 톡=새 선택. '♾️ 기한 없음 (무제한)' 토글(달력 흐리게, workDate=''·assignee='').
//      기한 없음 할 일은 달력 점 없이 목록 전체 보기에 항상 표시(정렬: 미완료→날짜순→기한 없음→완료).
//      firestore.rules 변경 없음(빈 문자열 workDate·assignee는 기존 규칙 허용).
// v15: 글 상세(내용 아래)와 '해야할 일' 추가·수정 시트(간단 메모 아래)에 '🤖 AI 의견 받기' 버튼 —
//      Cloudflare Worker POST /ai-feedback 으로 { board, title, location, workDate, note }를 보내
//      AI 의견을 연한 초록 카드(줄바꿈 보존)에 보여 주고 '복사'·'내용에 추가'/'메모에 넣기'·'닫기' 제공.
//      429는 '오늘 무료 한도를 다 썼어요. 내일 다시 이용해 주세요.' 안내. firestore.rules 변경 없음.
// v31: 메인 뒤로가기 종료 수정(wlIdx 정확 계산·종료 확인 전 pushState 제거·window.close+history.back) +
//      confirmModal cancelLabel/message 옵션 정정 + 동별 현황 글 전환 시 선택 항목 초기화.
// v32: 메인 뒤로가기 → 카톡식 "뒤로가기를 한 번 더 누르면 종료됩니다" (안드로이드 PWA 실제 종료 보장).
// v57: 전열 회로 뷰어 — index.json 매칭 시 도면 이미지+회로 하이라이트, 실패 시 PDF 폴백.
// v80: 동별 현황 첫 화면의 '평형별 도면 바로가기' 영역 제거 (라인 카드 전등/전열 버튼·뷰어 탭은 유지).
// v81: 동별 현황 라인 카드 정리 — 라인당 한 장짜리 카드로 통일(중복 평형 표기·PDF 개수 제거,
//      평형 옆에 [전등][전열] 버튼을 붙여 왼쪽 정렬, 상단 .dong-head 고정으로 스크롤 잘림 방지).
// v82: 라인 카드 안 [전등][전열] 도면 버튼 줄 제거 — 카드 전체가 하나의 버튼(work-row)이 되어
//      어디를 눌러도 바로 라인 상세가 열림. .dong-head 고정·동 선택 시 맨 위로 이동은 유지.
// v83: 동별 현황 상단 동 헤더의 옥상 문구 오른쪽에 라인 간 옥상 연결 여부 미니 SVG 아이콘 추가
//      (라인 블록 + 초록 ↔ 연결 / 빨간 × 막힘, 3라인 혼합은 구간마다 표시).
// v84: 동별 현황 라인 카드 — 'PDF N개'(사진/PDF 개수 줄) 제거(상세에서만 표시),
//      라인명 옆에 층수 배지(저층 • 고층 구분 항목에서 저층 시작~고층 끝, 예: 1~20층) 추가,
//      상단 동 헤더 옥상 문구·아이콘이 좁은 화면·큰 글꼴에서도 잘리지 않게 줄바꿈 허용.
// v85: 옥상 연결 아이콘을 아파트 건물 실루엣으로 — 라인마다 건물(옥상 난간·옥탑·창문·번호판),
//      이동 가능은 같은 높이 + 초록 옥상 다리(↔), 불가는 실제 최고층 차이(같으면 고정 단차) + 빨간 점선·×.
// v86: 동별 현황 라인 상세의 '면적' 항목 카드에서 면적 배지 바로 옆에 해당 동의 기계실 배지(A/B/C 기계실) 표시.
// v87: 관리자 전용 메뉴(게시판 관리·백업·관리·항목 추가·삭제·게시판 추가·관리자 수정)를 사용자 이름이 '권민철'일 때만 노출.
// v88: 동별 현황 라인 상세 '저층 • 고층 구분' 항목 카드 — 호수 | 저층·고층 2열 정렬(grid auto 1fr), 줄 수 제한 해제(1~4호가 ... 없이 다 보임), 끝 '·' 제거. 저장값·편집창은 그대로.
// v89: 미학·편의성 전면 개선 — 홈 게시판 가운데 정렬+건수, 세대 도면 버튼 '도면' 중복 제거, 사진 설명 한 줄·삭제 배지·순서 이동, 회로 뷰어 탭 compact·확대/축소·도면 전환, 옥상 번호판 중앙 정렬·상태 색, PC 과대 폭 버튼 정리, 업체 연락처 기본 전화 버튼 목록+검색·카테고리 칩+수정 토글, 상세 패널 전환 시 비움·스크롤 초기화·고정 바 보정, 라이트박스 썸네일 바, 뒤로가기 라벨 일치, 자동 저장됨 중복 제거, 동 라인 삭제 권민철 전용, 할 일 버튼 간격, 글 수 기준 표기.
// v90: 홈 건수 제거·게시판 아이콘·미완료 할 일/최근 글 요약·헤더 압축·삭제 버튼 경량화,
//      세대 도면 알약·평형 칩 바로 열기(전열=회로 뷰어, 전등=PDF 목록 시트+공유), 읽기 전용 빈 메모칸 숨김,
//      세대 도면 아래 파일 첨부 목록은 권민철(관리자)만, 도면 목록 시트에 도면별 공유 버튼.
// v91: 전열 회로 뷰어 4장 묶음 — 회로 미선택('전체')이면 평형별 기본 4장 묶음 PDF 14개를
//      미리 만들어 R2에 올려 둔 파일을 캔버스 렌더링 없이 바로 공유/다운로드.
// v92: 도면 게시판 글 — 내용이 A존·B존·C존 목록 줄이면 파랑(A)·초록(B)·주황(C) 색 카드로 보여 주고
//      원문 내용 칸은 '✎ 내용 수정'을 눌렀을 때만 엶. '흐름도_기호설명표' PDF가 붙은 글은 내용 아래에
//      흐름도 기호 설명표 그림(flow-legend.jpg, 캐시에 미리 받음)을 바로 띄우고 누르면 그 PDF를 새 탭으로 엶.
//      파일 첨부 큰 버튼 격자는 칸 너비 고정(minmax(0,1fr)) + 긴 이름 한 줄 전체 폭 + 공유·빼기 줄바꿈 금지.
// v93: 흐름도 기호 설명표 그림(flow-legend.jpg)을 CAD 원본 검증본으로 교체(배관 끊김 점 표시·3겹 동심원 264개·
//      추정 표기 정정) — 캐시에 새 그림을 다시 받기 위해 캐시 이름을 올림.
// v94: 흐름도 기호 설명표를 CAD 최종 검증본(6건 정정 — 첫 카드 '난방 흐름도', 화살표 방향, 급수 입상관 방향,
//      급수 배관 저·고 모두 주황, 동심원 3겹(급탕 A존 264개)·용도 미확정, 저수조(추정))으로 다시 교체.
// v95: 흐름도 글의 A존·B존·C존 색 카드를 누를 수 있게 — 누르면 파일 첨부의 같은 존 PDF(A존.pdf·B존.pdf·C존.pdf)를
//      새 탭으로 열고, 뱃지 옆에 '도면 보기 ›' 표시·누르는 느낌(active) 추가.
// v97: 흐름도 기호 설명표 — 검은 점을 현장 확인대로 '드레인밸브'로 표기(카드 5 제목 '각 동 입상관(세로 배관)과 드레인밸브',
//      '검은 점: 드레인밸브.'), 그림(flow-legend.jpg)을 새로 교체.
// v98: M-007_범례 확정본 반영 — ▷◁ 나비넥타이 모양을 '게이트밸브(M-007 범례 확정)', 급탕 '저·고+점'을
//      배관 구분 표기(•=급수 / ••=급탕 / •••=환탕, M-007 범례)로 정정. 그림(flow-legend.jpg)을 새로 교체.
// v99: 동별 현황 세대 도면 카드에 [난방배관] 알약 — 동→난방배관 PDF 목록(nanbang-dong.json,
//      네트워크 우선)을 읽어 그 동 평면도·계통도 목록(열기·공유)을 띄운다. PDF는 도면 게시판과 같은 R2 파일.
// v102: 동별 현황 세대 도면 카드·패널에 [위생배관] 버튼 — 동→위생배관 PDF 목록(wisaeng-dong.json,
//      네트워크 우선)을 읽어 그 동 급수·급탕/오·배수/위생 평면도 목록(열기·공유)을 띄운다.
//      패널 난방배관 버튼 클릭 핸들러가 없던 것도 함께 고침.
// v105: 공용부 배관 도면 시트 — 도면 글 2개(지하주차장 급수·급탕 / 오·배수)의 지하1·2·3층/원본 버튼이
//      인덱스 PDF 대신 앱 안 시트(층 탭 + 전체 강조 + 구역 카드 + 원본 목록)를 연다. 데이터 gong-index.json
//      (인덱스 PDF 8개 행·링크 그대로), 뒤로가기로 시트만 닫힘.
// v106: 검수 후속 — 보기/편집 분리(수정 버튼·삭제는 편집 안), 공유 아이콘 한 줄, 세대 도면 실제 개수, 게시판 카드 축소·칩 확대.
// v107: 동별 현황 라인 상세 오른쪽 잘림 수정(minmax(0,1fr)) · 긴 본문 끝 잘림 방지.
// v108: 지하층 전기 도면 3개(전력·동력·전등)도 앱 안 시트로(지하1·2·3층/원본 탭, 데이터 elec-index.json, 헤더 라벨 '지하주차장 전기 도면')
//       + 피드백 6건: 세대 도면 칩 줄바꿈(넘침 0), 흐름도 3열 카드 '난방' 잘림 수정, 보기 모드 '자동 저장됨'·'새 글 올리기' 숨김,
//       공유 아이콘을 3노드 SVG로 교체, 도면목록 본문 보기 모드 줄바꿈(층별 목록), 글자 위계·여백 정돈.
// v110: 통일감 마무리 5가지 — 홈 doc 게시판 아이콘 앰버 복원, 대표 CTA 50/16/12 통일,
//       뒤로/목록 3종 48/12/800 통일, 세대 도면 시트(.dwg-sheet)를 공용부 시트와 같은 언어로(키커·44×44 ×·흰 카드·3노드 공유 아이콘·뒤로가기 닫기),
//       홈 제목 위계(20 vs 16)·보기/편집 카드 라벨 고정·보기 모드 사진 설명칸 정리.
// v112: 글 상세 편집에서 긴 글을 타이핑할 때 화면이 아래 '사진 올리기'로 점프하던 문제 수정
//       (입력칸 높이 자동 맞춤을 접지 않고 복제본으로 측정 · 스크롤 위치 보존 · overflow-anchor).
// v113: 전열 회로 뷰어에서 펜(스타일러스)·터치·마우스로 도면을 끌 때 native dragstart가 걸려
//       도면 이미지가 반투명 유령처럼 딸려 나가고(🚫 커서) 팬이 멈추던 문제 수정 — #cvImg draggable="false",
//       .cv-stage/.cv-canvas user-select·-webkit-touch-callout·-webkit-user-drag:none, dragstart·selectstart 차단,
//       pointerdown 기본 동작 차단. 사진 크게보기(#lightbox)에도 같은 가드.
// v114: 도면 바텀시트 헤더 `?` 버튼 + 기호·약어 안내 시트 + "🤖 이 도면 AI에게 묻기"(기존 /ai-feedback 재사용).
//       세대 도면(위생·난방·전등)과 공용부 배관·지하층 전기 도면마다 다른 참고표, 밸브 미니 SVG, 원표기 우선 안내.
// v116: 도면 `?` 안내 PD 뜻 정정 — 범례 M-007 기준 '펌핑 배수관(집수정 펌프가 밀어 올리는 배수관)'.
//       위생배관·공용부 급수·급탕 안내의 'PD = 배관 샤프트'를 고치고, 공용부 오·배수 안내에 PD 항목 추가.
const CACHE_NAME = 'field-worklog-v116';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './firebase-config.js',
  './hillstate-192.png',
  './hillstate-512.png',
  './flow-legend.jpg',
  './nanbang-dong.json',
  './wisaeng-dong.json',
  './gong-index.json',
  './elec-index.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(ASSETS.map((url) =>
        fetch(new Request(url, { cache: 'reload' }))
          .then((res) => (res && res.ok ? cache.put(url, res) : null))
          .catch(() => null)
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('field-worklog-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (!req.url.startsWith(self.location.origin)) return; // Firebase·gstatic 요청은 그대로 통과

  const scopePath = new URL(self.registration.scope).pathname;
  const url = new URL(req.url);
  if (!url.pathname.startsWith(scopePath)) return; // 같은 도메인의 다른 앱은 건드리지 않음

  const isHTML = req.mode === 'navigate' ||
    url.pathname === scopePath ||
    url.pathname === scopePath + 'index.html';
  const isConfig = url.pathname === scopePath + 'firebase-config.js';
  const isCircuitIndex = url.pathname === scopePath + 'circuit-index.json' ||
    url.pathname === scopePath + 'nanbang-dong.json' ||
    url.pathname === scopePath + 'gong-index.json' ||
    url.pathname === scopePath + 'elec-index.json'; // v66: 회로 수정 즉시 반영 · v99: 난방 목록 · v105: 공용부 도면 시트 데이터도 네트워크 우선 · v108: 전기 도면 시트 데이터

  if (isHTML || isConfig || isCircuitIndex) {
    // 네트워크 우선: 최신 HTML·설정을 받아 캐시에 넣고, 오프라인이면 캐시 사용
    event.respondWith(
      fetch(req.url, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => {
              if (isHTML) { cache.put('./', copy.clone()); cache.put('./index.html', copy); }
              else { cache.put(req.url, copy); }
            });
            return res;
          }
          return caches.match(req, { ignoreSearch: true }).then((cached) => cached || res);
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then((cached) => cached || (isHTML ? caches.match('./index.html') : null))
          .then((cached) => cached || (isHTML ? caches.match('./') : null))
          .then((cached) => cached || new Response('오프라인 상태입니다.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))
        )
    );
    return;
  }

  // 정적 자산은 캐시 우선
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => new Response('오프라인 상태입니다.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
    })
  );
});
