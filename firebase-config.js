// 현장 작업노트 · Firebase 연결 설정
//
// 1) Firebase 콘솔(https://console.firebase.google.com)에서 프로젝트를 만들고
//    "웹 앱"을 추가하면 나오는 설정값을 아래 빈 칸에 그대로 붙여 넣습니다.
// 2) Firestore Database를 만들고(프로덕션 모드) 규칙은 firestore.rules 파일을 참고하세요.
// 3) apiKey 와 projectId 가 채워져 있으면 앱이 자동으로 "실시간 연결" 모드로 열립니다.
//    비워 두면 이 기기에만 저장하는 "데모 모드"로 동작합니다. (기본값)
//
// 무료 Spark 플랜은 카드 등록이 필요 없고, 하루 읽기 5만·쓰기 2만 회, 저장 1GiB까지 무료입니다.
//
// 2026-12-22: 권민철님 Firebase 프로젝트 wnote-eadad 웹 앱 설정 반영.
//   같은 프로젝트에 다른 앱이 쓸 수 있으므로 컬렉션 이름을 field_worklog_works 로 분리했습니다.
// 2026-12-22 v4: Cloudflare R2 버킷(field-worklog-files) + Worker 업로드 주소 추가.
//   Worker는 multipart/form-data 의 'file' 필드로 POST /upload 를 받고,
//   { ok, key, url, size, type, name } 을 돌려줍니다. (PDF 도면 · 고화질 원본 사진 저장)

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCi5TVKra2hEGaZ54MGtlvvVvQ_B9wx-cI",
  authDomain: "wnote-eadad.firebaseapp.com",
  projectId: "wnote-eadad",
  storageBucket: "wnote-eadad.firebasestorage.app",
  messagingSenderId: "404346416687",
  appId: "1:404346416687:web:a05cfd02f00150359e60da",

  // 선택: 팀에서만 쓰는 간단한 접근 코드(PIN). 값을 넣으면 앱을 열 때 코드 입력 화면이 먼저 뜹니다.
  // (화면만 가리는 용도라서, 자세한 보안은 firestore.rules 로 설정하세요.)
  accessPin: "",

  // Firestore 컬렉션 이름 (이 앱 전용: field_worklog_works)
  collection: "field_worklog_works",

  // Cloudflare R2 업로드 Worker 주소 (PDF 도면 + 고화질 원본 사진)
  r2UploadUrl: "https://field-worklog-upload.handup777.workers.dev"
};
