# 현장 작업노트 (v4)

현장 시설 관리 팀이 **작업별 작업 사진 + PDF 도면 + 공정(절차) + 필요 공구**를 함께 올리고 수정하는 웹앱(PWA)입니다.
GitHub Pages에 올려 쓰고, `firebase-config.js`에 설정값이 들어 있으면 실시간 공동 편집(Firebase Firestore)으로 동작합니다.
(설정을 비워 두면 이 기기에만 저장하는 데모 모드로 열립니다.)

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
| `sw.js` | 오프라인 캐시 서비스 워커 (`CACHE_NAME = field-worklog-v4`) |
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

## Firestore 저장 구조 (v4)

- `field_worklog_works/{작업ID}` — 작업 문서
  `id, title, category, location, note, status, workDate, assignee, steps[], tools[], photoCount, archived, archivedAt?, archivedBy?, rev, createdBy, createdAt, updatedBy, updatedAt, pdfs[]?(폴백), pdfCount?(폴백)`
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
- HEIC 등 브라우저가 못 읽는 사진 형식은 추가되지 않습니다. (JPG·PNG·WebP 권장)
- R2에 올린 파일은 Worker가 삭제를 허용하지 않으므로 앱에서 `빼기`만 되고 R2 원본은 남습니다. (Firebase 콘솔의 Cloudflare R2에서 직접 정리)
- JSON 백업(`전체 백업 저장`)은 Firestore 문서 기준이라, 서브컬렉션에 있는 PDF 도면 메타데이터는 포함되지 않습니다. (pdfs 배열 폴백일 때는 작업 문서와 함께 백업됩니다)
- 공정·공구 삭제 표시(tombstone)는 저장 후 7일 뒤 흔적이 정리됩니다.
- 저장량 표시는 추정치입니다.

맨 아래 문구 `만든이 권민철 · 강서 힐스테이트`는 `index.html`의 `class="credit"` 한 줄만 고치면 바뀝니다.
