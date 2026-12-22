# 강서 힐스테이트 설비노트 (v11)

현장 시설 관리 팀이 **게시판별로 글·사진(자료 게시판은 PDF 안내문·도면까지)**을 함께 올리고 수정하는 웹앱(PWA)입니다.
GitHub Pages에 올려 쓰고, `firebase-config.js`에 설정값이 들어 있으면 실시간 공동 편집(Firebase Firestore)으로 동작합니다.
(설정을 비워 두면 이 기기에만 저장하는 데모 모드로 열립니다.)

## v11에서 달라진 점 (홈 초간단 정리)

- **모바일 상단 헤더 2줄 배치** — 390px에서 `강서 힐스테이트 설비노트`가 `강서 힐스테이트 설비…`로 잘리던 문제를 고쳤습니다. 모바일(899px 이하)에서는 윗줄에 `[체크 아이콘] 강서 힐스테이트 설비노트`(18px, 전체 폭), 아랫줄 왼쪽 `● 함께 보는 중` · 오른쪽 `권민철` 버튼을 둡니다. 상단 헤더 높이는 `ResizeObserver`로 재어 `--bar-h`에 반영하므로 상세 화면 상단 고정 바도 겹치지 않습니다. PC(900px 이상)는 기존 한 줄을 그대로 유지합니다.
- **게시판 카드의 `글·사진` / `글·사진·PDF` 배지 제거** — 홈 카드는 아이콘 · 게시판 이름 · 글 개수(`0개`, `1개`)만 남습니다. 게시판 양식(`work` | `doc`)과 아이콘 색, 검색·삭제함 목록의 유형 배지, `게시판 관리` 모달의 양식 선택은 그대로입니다.
- **홈 아래 `＋ 새 게시판 만들기` 버튼 제거** — 홈 화면에서는 빼고 `📋 게시판 관리`(🔒 관리자 전용) 모달 안의 `＋ 새 게시판 만들기`만 남깁니다.
- `sw.js` 캐시 이름: `field-worklog-v11`.

## v10에서 달라진 점 (화면 중복 정리)

- **하단 고정 액션 바 제거** — `📷 사진 찍기` · `🖼️ 앨범` · `📄 PDF 올리기`가 있던 고정 바를 완전히 없앴습니다. 본문 안의 `사진 찍기` · `앨범에서 고르기` · `파일 올리기`와 겹쳐 화면만 가리던 부분이고, 본문 아래 여백(`padding-bottom`)과 토스트 위치도 그만큼 줄였습니다.
- **`PDF 첨부` → `파일 첨부` 점선 박스 1개로 단순화** — 섹션 제목은 `파일 첨부`(0개일 때는 숫자 없음, 1개 이상일 때만 `파일 첨부 N개`). 점선 박스 문구는 `파일 올리기` / `현재 PDF 파일 지원 · 최대 25MB`이고, 누르면 바로 파일을 고릅니다(`accept="application/pdf,.pdf"`). 중복이던 `＋ PDF 올리기` 흰색 버튼은 없앴고, 파일이 이미 있을 때는 목록 아래에 같은 점선 박스가 추가용으로 남습니다.
- **`내용` placeholder 안내** — `여기에 내용을 편하게 적어 주세요` 아래 줄에 `(유튜브 링크를 붙여넣으면 아래에 영상이 바로 뜹니다)`를 함께 보여 줍니다.
- 사진 섹션의 빈 점선 박스는 누르면 바로 앨범에서 고르기로 연결되며, `사진 찍기` · `앨범에서 고르기` 두 버튼은 그대로입니다.
- `sw.js` 캐시 이름: `field-worklog-v10`.

## v9에서 달라진 점 (초간단 게시판)

- **공정 · 필요 공구·자재 · 사진 태그 선택기 제거** — 빨간 X로 표시해 주신 세 가지 섹션/위젯을 화면에서 싹 없앴습니다. 기존 글에 `steps`·`tools`·`tag` 데이터가 들어 있어도 지우지 않고 백업·저장·병합에서 그대로 보존하며, 화면과 `카톡 공유용 복사`에서는 깔끔히 숨깁니다.
- **`폴더` → `게시판`으로 용어 통일** — `전체 게시판`, `게시판 관리`(관리자 PIN `2885` 해시 잠금 유지), `＋ 새 게시판 만들기`, 게시글 상단 `게시판` 선택. 게시판 양식은 `📝 글·사진` / `📄 글·사진·PDF`로 쉬운 문구만 남겼습니다.
- **초간단 글 화면(위→아래)** — `< 목록` · `✓ 자동 저장됨` · `카톡 공유용 복사` → 게시판·작성일 → 둥근 흰색 **제목** → 작고 가벼운 **위치** 한 줄 → 크고 시원한 둥근 흰색 **내용** 글쓰기 카드(`min-height: 220px`, placeholder `여기에 내용을 편하게 적어 주세요`) → **사진**(점선 둥근 `사진 올리기` 박스, `사진 찍기`·`앨범에서 고르기`, 작은 `글씨·명판 선명하게` 한 줄, 사진 카드는 사진+설명만) → 자료 게시판에만 **PDF 첨부**(같은 점선 둥근 스타일) → 맨 아래 빨간 **삭제**.
- **0 문구 없음** — 사진 각수가 1장 이상일 때만 `사진 N장`, PDF도 1개 이상일 때만 `PDF N개`를 보여 줍니다. 목록은 제목 + 본문 첫 줄 미리보기(회색 한 줄) + 첨부 개수만.
- **하단 고정 바** — `📝 글·사진` 게시판: `📷 사진 찍기` / `🖼️ 앨범`, `📄 글·사진·PDF` 게시판: `📷 사진 찍기` / `📄 PDF 올리기`.
- **유튜브 링크 자동 임베드** — 본문 `내용` 안에 `youtube.com/watch?v=…`, `youtu.be/…`, `youtube.com/shorts/…`, `m.youtube.com/watch?v=…` 링크를 넣으면 동영상 ID를 자동 추출해 본문 바로 아래에 16:9 반응형(`youtube-nocookie.com/embed/{ID}`, `loading="lazy"`, `allowfullscreen`, 둥근 모서리 14px) 플레이어를 띄웁니다. 입력·붙여넣기 후 약 300ms(debounce) 만에 미리보기가 갱신되고, 중복 링크는 한 번만 · 최대 5개까지 보여 줍니다. 본문 텍스트(`note`)에 그대로 저장되므로 `firestore.rules` 수정은 필요 없습니다.
- `sw.js` 캐시 이름: `field-worklog-v9`.

## v8에서 달라진 점

- **`삭제` 버튼** — 상세 맨 아래의 `보관(숨김)`을 빨간 `삭제` 버튼으로 바꿨습니다. 누르면 `이 글을 삭제할까요?` 확인 모달(“목록에서 바로 사라집니다. 실수로 지웠다면 '백업·관리 → 삭제한 글 보기'에서 다시 살릴 수 있어요.”)이 뜨고 `삭제`로 확인합니다.
- **`삭제한 글 보기` · `복구하기`** — `백업·관리`의 `보관한 글 보기`를 `삭제한 글 보기`로, 목록의 복원 버튼을 `복구하기`로 바꿨습니다.
- 실제 삭제는 하지 않고 기존처럼 `archived: true` 소프트 삭제만 사용합니다(`allow delete: if false` 규칙 그대로, 콘솔 수정 불필요).
- 앱 이름: **강서 힐스테이트 설비노트**(manifest·헤더·제목·백업 파일명에도 반영).
- `sw.js` 캐시 이름: `field-worklog-v8`.

## v7에서 달라진 점

- **목록 게시판화** — 글 행에서 `사진 0장 · PDF 0개 · 공정 0 · 공구 0` 같은 0 개수 문구를 없앴습니다. 사진·PDF·공정·공구가 1개 이상일 때만 표시합니다.
- **메모 첫 줄 미리보기** — 메모(`note`)가 있으면 제목 바로 아래에 첫 줄을 회색 한 줄(말줄임)으로 보여 줍니다.
- **폴더 안 목록 정리** — 폴더 안에서는 각 행의 `작업`/`자료` 유형 배지를 생략하고(작업 진행 막대는 유지), 전체 검색·보관함처럼 폴더가 섞여 보일 때만 폴더명·유형 배지를 표시합니다.
- **관리자 전용 폴더 관리** — `폴더 관리`·`＋ 새 폴더 만들기`를 누르면 관리자 4자리 번호를 먼저 묻습니다. 번호는 소스에 평문으로 두지 않고 SHA-256 해시(`crypto.subtle`, 미지원 환경은 FNV-1a 폴백 해시)로 비교하며, 한 번 맞히면 그 탭 세션(`sessionStorage`) 동안 다시 묻지 않습니다. 틀리면 “번호가 맞지 않습니다. 관리자만 폴더를 수정할 수 있어요.”를 보여 줍니다. 글·사진·PDF 조회·작성·업로드는 번호 없이 그대로 동작합니다.
- `sw.js` 캐시 이름: `field-worklog-v8`.

## v6에서 달라진 점

- **폴더식 첫 화면** — 기본 폴더 4개: `시설`(작업) · `영선`(작업) · `동절기`(자료) · `자료실`(자료).
  - 첫 화면은 폴더 카드(아이콘·이름·유형 라벨 `작업`/`자료`·글 개수) 그리드 + **전체 검색** + **폴더 관리**.
  - 폴더 안에 들어가면 `< 전체 폴더` 뒤로가기, 폴더 이름, **`＋ 새 작업 올리기` / `＋ 새 자료 올리기`** 큰 버튼, 그 폴더의 글 목록.
  - **폴더 관리 모달**: `＋ 새 폴더 만들기`(이름 + 양식 `🔧 작업` / `📄 자료`), 이름 수정, 양식 변경, 순서 이동(위/아래), 숨김·다시 보이기.
  - 폴더 목록은 `field_worklog_works/__folders_config__` 문서 하나(`note`에 JSON, ≤5000자)에 저장해 팀 전체에 실시간 반영됩니다. **기존 v4 Firestore 규칙을 그대로 씁니다(콘솔 규칙 다시 수정 불필요).**
- **작업 글 / 자료 글 양식 분리** — 글의 양식은 `status` 필드(`work` | `doc`), 폴더는 `category` 필드(폴더 ID, ≤20자)에 저장합니다.
  - 🔧 **작업 글**: 제목 · 폴더 이동 · 위치 · **공정**(체크 + 내용 + 주의) · **작업 사진** · **필요 공구** · 메모. `PDF 도면·안내문` 섹션과 `상태·작업일·담당자` 칸은 숨김. 하단 바 `📷 사진 찍기` / `＋ 공정 추가`.
  - 📄 **자료 글**: 제목 · 폴더 이동 · 위치 · **사진·안내문** · **PDF 도면·안내문**(R2 업로드 · 열기 · 빼기) · 간단 메모. `공정` · `필요 공구` 섹션과 `상태·작업일·담당자` 칸은 숨김. 하단 바 `📷 사진 찍기` / `📄 PDF 올리기`.
- **전체 검색** — 모든 폴더의 글에서 제목·공정·공구·메모·PDF 이름을 찾고, 결과에 어느 폴더 글인지 배지로 표시합니다.
- **카톡 공유용 복사** — 작업 글은 공정·공구·사진 위주, 자료 글은 메모·사진·PDF 링크 위주로 만듭니다.
- **백업 v3** — `전체 백업 저장` 파일에 `folders`(폴더 목록)를 함께 저장하고, 불러올 때 있으면 함께 복원합니다(예전 백업도 그대로 호환).
- **HEIC 안내** — 아이폰 `.heic`/`.heif` 사진 변환 실패 시 “아이폰(HEIC) 사진은 크롬에서 안 열릴 수 있어요. 카메라로 새로 찍거나 JPG로 바꿔 올려 주세요.”라고 안내합니다.
- **예전 분류 호환** — v5의 `category`(`배관`·`난방`·`전기`·`승강기`·`영선`·`기타`) 글도 `시설`(영선은 `영선`) 폴더로 안전하게 매핑해 보입니다.
- `sw.js` 캐시 이름: `field-worklog-v6`.

## v4에서 달라진 점

- **PDF 도면** — 상세 화면에 `PDF 도면` 섹션 추가. 큰 **`+ PDF 도면 올리기`** 버튼으로 PDF(최대 25MB)를 고르면 Cloudflare R2 Worker로 올라가고, 목록에 파일명·용량(`1.8 MB`)·올린 사람·시각과 큰 **`열기`** 링크(새 탭 원본 PDF), 조용한 **`빼기`**(`deleted: true` 표시만)가 표시됩니다.
  - 메타데이터는 `field_worklog_works/{workId}/pdfs/{pdfId}` 서브컬렉션에 저장하고, 콘솔 규칙이 아직 서브컬렉션을 막고 있으면 작업 문서의 `pdfs` 배열 + `pdfCount`로 자동 대체합니다.
- **R2 고화질 원본 사진** — 목록·그리드용 320px 썸네일(`thumb`)은 그대로 Firestore에 두고, 크게 보기용 원본은 R2 Worker로 올려 `photos/{photoId}` 문서에 `fullUrl` · `fullKey` · `r2`를 저장합니다.
  - 일반 사진: 긴 변 **1400px** · JPEG q=0.78 / **`글씨·명판 선명하게`** 체크 시: 긴 변 **2400px** · q=0.86.
  - R2 업로드가 실패하면 기존 Firestore 저장(`full/main` 또는 `data`)으로 자동 폴백합니다.
- **라이트박스** — `p.fullUrl`을 우선 표시하고, 새 탭에서 **`원본 크게 보기 ↗`** 링크로 핀치 줌을 편하게 쓸 수 있습니다.
- **카톡 공유용 복사** — PDF 도면 개수 · 파일명 · 링크를 요약 텍스트에 포함합니다.
- **백업·관리 저장량 안내** — `Firestore 1GB + Cloudflare R2(무료 10GB)` 기준으로 표시.
- `sw.js` 캐시 이름: `field-worklog-v4`.

### v3 기능 (그대로 유지)

- 첫 실행 이름 입력 모달, 큰 글자·큰 버튼(16px+, 48~56px), `함께 보는 중` 배지, `✓ 자동 저장됨`, 하단 고정 바 `📷 사진 찍기` / `＋ 공정 추가`, `보관(숨김)`, `runTransaction` 병합, `updateDoc` 부분 갱신.

## 파일 구조

| 파일 | 하는 일 |
|---|---|
| `index.html` | 앱 전체 (화면·스타일·동작이 이 파일 하나에 들어 있음) |
| `firebase-config.js` | Firebase 키, 컬렉션 이름, R2 Worker 주소(`r2UploadUrl`), 접근 코드(PIN) 설정. 비어 있으면 데모 모드 |
| `manifest.json` | PWA 설치 정보 (앱 이름·아이콘·테마색) |
| `sw.js` | 오프라인 캐시 서비스 워커 (`CACHE_NAME = field-worklog-v11`) |
| `icon-192.png` · `icon-512.png` | 홈 화면 아이콘 |
| `preview-mobile.html` | PC에서 390×844 모바일 미리보기 |
| `firestore.rules` | Firestore에 붙여 넣을 보안 규칙 (v4 — 아래 저장 구조 참고) |

## GitHub Pages 배포

- 저장소 `handup777-coder/field-worklog`, Pages는 `gh-pages` 브랜치 `/ (root)` 기준입니다.
- 주소: https://handup777-coder.github.io/field-worklog/
- 코드를 고친 뒤 `main`과 `gh-pages` 두 브랜치에 같은 내용을 올리고, `sw.js`의 `CACHE_NAME`을 올리면 기기 캐시가 새로 받아집니다.

## Cloudflare R2 연동 (v4)

- 버킷: `field-worklog-files` (무료 10GB)
- Worker: `https://field-worklog-upload.handup777.workers.dev`
  - `GET /health` → `{ ok: true, service: "field-worklog-r2" }`
  - `POST /upload` — **multipart/form-data의 `file` 필드**로 파일을 보내면 `{ ok, key, url, size, type, name }` 반환 (Origin 허용: `https://handup777-coder.github.io`, 그 외 403)
  - `GET /file/<key>` — 원본 파일 (공개 읽기, CORS 허용)
  - `DELETE /file/<key>` — 405 (삭제 불가. 앱의 `빼기`는 `deleted: true` 표시만)
- Worker 호출은 원시 본문(`Content-Type: application/pdf` 등)이 아니라 **FormData(`file`)** 로 보내야 동작합니다. 앱은 `FormData`로 업로드합니다.

## Firestore 저장 구조 (v6)

- `field_worklog_works/__folders_config__` — **팀 공유 폴더 목록** 문서 하나
  `title: "__folders_config__"`, `archived: true`, `note: JSON.stringify([{id,name,kind,hidden}, ...])` (≤5000자), `createdBy, updatedBy, createdAt, updatedAt, rev`
  - 앱은 목록·보관함·백업·검색·저장량에서 이 문서(`id === '__folders_config__'`)를 완전히 제외합니다.
  - v4 `validWork` 규칙을 그대로 통과합니다.
- `field_worklog_works/{작업ID}` — 글 문서
  `id, title, category(폴더 ID ≤20자, 예: sisul/youngsun/winter/docs/f_xxxxxx), status('work' | 'doc'), location, note, steps[], tools[], photoCount, archived, archivedAt?, archivedBy?, rev, createdBy, createdAt, updatedBy, updatedAt, pdfs[]?(폴백), pdfCount?(폴백)`
  - 작업 글은 `steps[]`/`tools[]`를, 자료 글은 `pdfs`를 주로 씁니다. 양식과 무관하게 데이터는 보존됩니다.
  - `steps[]` / `tools[]` 항목은 `{ id, ..., updatedAt, updatedBy }`, 지운 항목은 `{ id, _deleted: true, updatedAt }` (7일 뒤 정리)
- `field_worklog_works/{작업ID}/photos/{사진ID}` — **썸네일 문서** (긴 변 320px, JPEG q=0.65, 약 15~30KB)
  `id, workId, thumb, tag, caption, w, h, bytes, createdAt, createdBy, updatedAt, updatedBy, hasFull, hq?, deleted?, fullUrl?(R2), fullKey?(R2), r2?(R2)`
- `field_worklog_works/{작업ID}/photos/{사진ID}/full/main` — **크게 보기용 사진의 Firestore 대체 경로** (R2를 못 쓸 때만)
  `data` (기본: 긴 변 1000px q=0.72, 25만 자 이하 / 고화질: 긴 변 1800px q=0.80, 65만 자 이하), `w, h, bytes, createdAt, createdBy, updatedAt, updatedBy`
- `field_worklog_works/{작업ID}/pdfs/{도면ID}` — **PDF 도면 메타데이터** (원본은 R2)
  `id, name, size, url, key, createdBy, createdAt, updatedAt, deleted, deletedAt?, deletedBy?`
- **이전 규칙(v2)과의 호환**: 콘솔에 아직 v2 규칙이 게시되어 있으면
  - `photos/{photoId}`는 `data` 필드가 필수라서 앱이 `data = thumb`(썸네일)으로 채워 저장합니다. 원본 사진은 R2의 `fullUrl`을 보므로 고화질 그대로 보입니다.
  - `photos/{photoId}/full/main`과 `pdfs` 서브컬렉션 쓰기는 권한 거부 → 앱이 자동으로 작업 문서의 `pdfs` 배열로 대체합니다.
  → 새 `firestore.rules`를 콘솔 Firestore **규칙** 탭에 붙여 넣고 **게시**하면 PDF 서브컬렉션·썸네일 분리·고화질이 모두 켜집니다.

### 무료 Spark 플랜 한도

- 하루 읽기 5만 회 · 쓰기 2만 회 · 저장 1GiB.
- 큰 사진은 R2(무료 10GB)에 저장하므로 Firestore에는 썸네일(약 15~30KB)만 쌓입니다.

### 알려진 한계

- `firestore.rules`는 링크를 아는 사람이면 쓰게 되어 있습니다. 외부에 넓게 공개할 때는 Firebase Authentication과 규칙을 추가하세요.
- HEIC 등 브라우저가 못 읽는 사진 형식은 추가되지 않습니다. (JPG·PNG·WebP 권장 — HEIC는 안내 문구를 보여 줍니다)
- R2에 올린 파일은 Worker가 삭제를 허용하지 않으므로 앱에서 `빼기`만 되고 R2 원본은 남습니다. (Firebase 콘솔의 Cloudflare R2에서 직접 정리)
- JSON 백업(`전체 백업 저장`)은 글·사진·PDF 메타데이터·폴더 목록(`folders`)을 포함합니다(v3).
- 공정·공구 삭제 표시(tombstone)는 저장 후 7일 뒤 흔적이 정리됩니다.
- 저장량 표시는 추정치입니다.

맨 아래 문구 `만든이 권민철 · 강서 힐스테이트`는 `index.html`의 `class="credit"` 한 줄만 고치면 바뀝니다.
