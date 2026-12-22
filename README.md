# 현장 작업노트 (v3)

현장 시설 관리 팀이 **작업별 작업 사진 + 공정(절차) + 필요 공구**를 함께 올리고 수정하는 웹앱(PWA)입니다.
GitHub Pages에 올려 쓰고, `firebase-config.js`에 설정값이 들어 있으면 실시간 공동 편집(Firebase Firestore)으로 동작합니다.
(설정을 비워 두면 이 기기에만 저장하는 데모 모드로 열립니다.)

## v3에서 달라진 점

- **첫 실행 이름 입력 모달** — 작성자 기본값 하드코딩을 없앴습니다. 오른쪽 위 이름을 누르면 언제든 바꿀 수 있습니다.
- **70대·초보자용 큰 화면** — 본문·입력 글자 16px 이상, 주요 버튼 48~56px, `＋ 새 작업 올리기` 강조, `✓ 자동 저장됨` 표시, 현장 예시 placeholder.
- **백업·관리는 접어 둠** — `JSON 내보내기/불러오기`는 맨 아래 `백업·관리`(details) 안의 **`전체 백업 저장` / `백업 불러오기`** 로 이동. 그 안에 `보관한 작업 보기`와 저장량(작업 N건 · 사진 M장 · 대략 X KB / 무료 1GB) 표시.
- **하단 고정 액션 바** — 상세 화면 아래에 `📷 사진 찍기`, `＋ 공정 추가` 항상 표시. 사진 영역에도 `사진 찍기` / `앨범에서 고르기` 큰 버튼.
- **카톡 공유용 복사** — 작업명·위치·상태·공정 체크 목록·공구 목록·사진 수를 텍스트로 복사(클립보드 실패 시 textarea fallback).
- **삭제 대신 보관(숨김)** — 작업은 `archived: true / archivedAt / archivedBy`로만 숨기고, `보관한 작업 보기`에서 `다시 꺼내기`. 사진도 `deleted: true` 표시만 남깁니다. (Firestore 규칙에서 실제 `delete`는 금지)
- **동시 수정 충돌 방지** — 작업 저장은 `runTransaction`으로 최신 문서를 읽어 `steps`·`tools`를 `id`+`updatedAt` 기준 병합(지운 항목은 `_deleted` tombstone), `rev` 1씩 증가. 사진 태그·설명은 `updateDoc` 부분 갱신.
- **작업 메타** — `status`(진행중/완료), `workDate`(YYYY-MM-DD), `assignee`(선택). 목록에 상태 배지와 날짜 표시.
- **사진 썸네일 분리** — 목록·상세에는 320px 썸네일(`photos/{photoId}`)만, 크게 보기용 사진은 `photos/{photoId}/full/main`에 따로 저장해 라이트박스를 열 때만 읽습니다.
- **글씨·명판 선명하게(고화질) 토글** — 체크하면 크게 보기용 사진을 최대 1800px · JPEG q=0.80(65만 자 이하로 자동 조절)로 저장합니다. 전화번호표·명판처럼 작은 글씨용이며, 썸네일은 그대로 320px로 가볍게 유지합니다.
- `sw.js` 캐시 이름: `field-worklog-v3` (v3.1 고화질 규칙 상한 포함).

## 파일 구조

| 파일 | 하는 일 |
|---|---|
| `index.html` | 앱 전체 (화면·스타일·동작이 이 파일 하나에 들어 있음) |
| `firebase-config.js` | Firebase 키와 접근 코드(PIN) 설정. 비어 있으면 데모 모드 |
| `manifest.json` | PWA 설치 정보 (앱 이름·아이콘·테마색) |
| `sw.js` | 오프라인 캐시 서비스 워커 (`CACHE_NAME = field-worklog-v3`) |
| `icon-192.png` · `icon-512.png` | 홈 화면 아이콘 |
| `firestore.rules` | Firestore에 붙여 넣을 보안 규칙 (v3 — 아래 저장 구조 참고) |

## GitHub Pages 배포

- 저장소 `handup777-coder/field-worklog`, Pages는 `gh-pages` 브랜치 `/ (root)` 기준입니다.
- 주소: https://handup777-coder.github.io/field-worklog/
- 코드를 고친 뒤 `main`과 `gh-pages` 두 브랜치에 같은 내용을 올리고, `sw.js`의 `CACHE_NAME`을 올리면 기기 캐시가 새로 받아집니다.

## Firestore 저장 구조 (v3)

- `field_worklog_works/{작업ID}` — 작업 문서
  `id, title, category, location, note, status, workDate, assignee, steps[], tools[], photoCount, archived, archivedAt?, archivedBy?, rev, createdBy, createdAt, updatedBy, updatedAt`
  - `steps[]` / `tools[]` 항목은 `{ id, ..., updatedAt, updatedBy }`, 지운 항목은 `{ id, _deleted: true, updatedAt }` (7일 뒤 정리)
- `field_worklog_works/{작업ID}/photos/{사진ID}` — **썸네일 문서** (긴 변 320px, JPEG q=0.65, 약 15~30KB)
  `id, workId, thumb, tag, caption, w, h, bytes, createdAt, createdBy, updatedAt, updatedBy, hasFull, hq?, deleted?`
- `field_worklog_works/{작업ID}/photos/{사진ID}/full/main` — **크게 보기용 사진**
  `data` (기본: 긴 변 1000px q=0.72, 25만 자 이하 / 고화질: 긴 변 1800px q=0.80, 65만 자 이하), `w, h, bytes, createdAt, createdBy, updatedAt, updatedBy`
- **이전 규칙(v2)과의 호환**: 콘솔에 아직 v2 규칙이 게시되어 있으면 `full/main` 쓰기가 권한 거부됩니다. 그때 앱은 자동으로 예전 방식(사진 문서의 `data` 필드)으로 저장하므로 동작은 하지만 수 Mb급 고화질 큰 사진은 저장되지 않습니다.
  → 새 `firestore.rules`를 콘솔 Firestore **규칙** 탭에 붙여 넣고 **게시**해야 썸네일 분리·고화질이 모두 켜집니다.

### 무료 Spark 플랜 한도

- 하루 읽기 5만 회 · 쓰기 2만 회 · 저장 1GiB.
- 큰 사진 1건은 70만 자 이하(약 0.7MB 이하)로 조절해 Firestore 문서 1MiB 제한 안에 들어갑니다.
- 실시간 구독은 목록·상세에 보이는 썸네일 문서와 작업 문서만 읽고, 큰 사진 문서는 라이트박스를 열 때 한 건만 읽습니다.

### 알려진 한계

- `firestore.rules`는 링크를 아는 사람이면 쓰게 되어 있습니다. 외부에 넓게 공개할 때는 Firebase Authentication과 규칙을 추가하세요.
- HEIC 등 브라우저가 못 읽는 사진 형식은 추가되지 않습니다. (JPG·PNG·WebP 권장)
- 공정·공구 삭제 표시(tombstone)는 저장 후 7일 뒤 흔적이 정리됩니다. 그 사이 아주 오래된 오프라인 기기가 되살릴 수는 있으나 실사용에서는 거의 없습니다.
- 저장량 표시는 추정치입니다.

맨 아래 문구 `만든이 권민철 · 강서 힐스테이트`는 `index.html`의 `class="credit"` 한 줄만 고치면 바뀝니다.
