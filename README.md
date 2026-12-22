# 현장 작업노트 (프로토타입)

현장 시설 관리 팀이 **작업별 작업 사진 + 공정(절차) + 필요 공구**를 함께 올리고 수정하는 웹앱(PWA)입니다.
GitHub Pages에 그대로 올려 쓰고, `firebase-config.js`에 설정값을 넣으면 실시간 공동 편집(Firebase Firestore)으로 바뀝니다.
아무것도 넣지 않아도 **데모(로컬) 모드**로 바로 눌러 볼 수 있습니다.

## 파일 구조

| 파일 | 하는 일 |
|---|---|
| `index.html` | 앱 전체 (화면·스타일·동작이 이 파일 하나에 들어 있음) |
| `firebase-config.js` | Firebase 키와 접근 코드(PIN) 설정. 비어 있으면 데모 모드 |
| `manifest.json` | PWA 설치 정보 (앱 이름·아이콘·테마색) |
| `sw.js` | 오프라인 캐시 서비스 워커 (`CACHE_NAME = field-worklog-v2`) |
| `icon-192.png` · `icon-512.png` | 홈 화면 아이콘 |
| `firestore.rules` | Firestore에 붙여 넣을 기본 보안 규칙 |

## 바로 써 보기 (데모 모드)

`index.html`을 브라우저로 열면(또는 GitHub Pages에 올리면) 바로 동작합니다.
- 작업·공정·공구는 이 기기의 `localStorage`, 사진은 `IndexedDB`에 저장됩니다.
- 첫 실행에는 예시 작업 3건(`배관 보온재 보수`, `고층부 난방 드레인 점검`, `대림바스 전환밸브 교체 (BFB-426)`)이 들어 있습니다.
- 상단의 이름(`권민철`)을 누르면 작성자 이름을 바꿀 수 있고, 바꾼 이름은 기기에 기억됩니다.
- 왼쪽(모바일은 목록 위 오른쪽)의 **JSON 내보내기 / JSON 불러오기**로 작업·사진을 한 파일로 백업·복원할 수 있습니다.

## GitHub Pages 배포

1. GitHub에서 새 저장소(예: `WorkLog`)를 만들고 이 폴더의 파일을 올립니다.
2. 저장소 → Settings → Pages → Branch를 `main` / `/ (root)`로 저장합니다.
3. 주소 `https://<아이디>.github.io/WorkLog/` 로 열고, 크롬(안드로이드) 메뉴의 **홈 화면에 추가**로 설치합니다.
4. 코드를 고친 뒤 다시 배포할 때는 `sw.js`의 `CACHE_NAME` 버전(현재 `field-worklog-v2`)을 올리면 기기의 캐시가 새로 받아집니다.

## Firebase 실시간 공동 편집으로 바꾸기

1. [Firebase 콘솔](https://console.firebase.google.com)에서 프로젝트를 만들고(무료 Spark 플랜, 카드 등록 없음),
   **빌드 → Firestore Database → 데이터베이스 만들기**를 누릅니다. (프로덕션 모드로 시작)
2. 프로젝트 설정 → 내 앱 → **웹 앱 추가**를 누르고, 나오는 `firebaseConfig` 값을 `firebase-config.js`의 `window.FIREBASE_CONFIG`에 붙여 넣습니다.
3. Firestore → **규칙** 탭에 `firestore.rules` 내용을 붙여 넣고 게시합니다.
4. 사이트를 새로 열면 상단 표시가 **데모 모드 → 실시간 연결**로 바뀝니다. 팀원 모두 같은 주소를 열면 서로의 수정이 바로 반영됩니다.
   - 연결이 8초 안에 되지 않으면(예: Firestore Database를 아직 만들지 않음) 상단 표시가 빨간 **연결 오류**로 바뀝니다. 데이터가 들어오기 시작하면 자동으로 **실시간 연결**로 돌아옵니다.

`firebase-config.js`에 넣는 값:

```js
window.FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "...",
  accessPin: "",        // 선택: 팀 접근 코드 (비우면 PIN 화면 없음)
  collection: "field_worklog_works"   // Firestore 컬렉션 이름 (현재 설정)
};
```

### 저장 구조

- `field_worklog_works/{작업ID}` — 작업명·분류·위치·메모·공정 배열(`steps`)·공구 배열(`tools`)·작성자/수정자·`photoCount`
- `field_worklog_works/{작업ID}/photos/{사진ID}` — 사진 1장당 문서 1개 (`data`: JPEG dataURL, `tag`, `caption`, `w`, `h`, `bytes`, `createdBy`, `createdAt`)
- 사진은 올리기 전에 브라우저 캔버스에서 **최대 1000px · JPEG 품질 0.72**로 자동 압축하고, 150KB가 넘으면 품질을 낮추거나 크기를 한 번 더 줄여 Firestore 문서 1MB 제한 안에 들어가게 합니다. (실측 1장당 약 60~150KB)
- 선택: `accessPin`을 넣으면 앱을 열 때 접근 코드 입력 화면이 먼저 뜹니다. 화면만 가리는 용도이므로 실제 보호는 `firestore.rules`로 설정하세요.
- Firestore 무료 Spark 플랜 한도: 하루 읽기 5만 회 · 쓰기 2만 회 · 저장 1GiB.

### 알려진 한계 (프로토타입 기준)

- 공정·공구 배열은 작업 문서 하나에 들어 있어서, 두 사람이 **같은 작업을 동시에** 고치면 나중에 저장한 쪽이 덮어씁니다. (다른 작업을 동시에 고치는 것은 문제없음)
- `firestore.rules` 기본값은 링크를 아는 사람이면 쓰게 되어 있습니다. 외부에 넓게 공개할 때는 Firebase Authentication(익명/이메일)과 규칙을 추가하세요.
- 사진은 HEIC 등 브라우저가 못 읽는 형식이면 추가되지 않습니다. (JPG·PNG·WebP 권장)
- 실기기 카메라 촬영·Firebase 실연결은 프로토타입 제작 시점에 실제 계정으로 검증하지 않았습니다. 데모 모드와 UI·상호작용은 390×844 / 1280×800에서 검증했습니다.
- PIN 화면은 기기당 한 번 풀리면 `localStorage`에 기억됩니다. (같은 기기를 여러 사람이 쓸 때는 브라우저 저장 데이터를 지우면 다시 물어봅니다)

맨 아래 문구 `만든이 권민철 · 강서 힐스테이트`는 `index.html`의 `class="credit"` 한 줄만 고치면 바뀝니다.
