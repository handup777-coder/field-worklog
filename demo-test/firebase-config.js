window.FIREBASE_CONFIG = {};
/* [v15 demo-test 전용 · 임시] AI 의견 받기 화면 확인용 가짜 응답 — 최종 배포에서 demo-test 폴더째 제거됩니다. */
(function(){
  var realFetch = window.fetch.bind(window);
  window.__AI_MOCK_LOG = [];
  window.fetch = function(url, opts){
    if (String(url).indexOf('/ai-feedback') >= 0) {
      var body = {};
      try { body = JSON.parse((opts && opts.body) || '{}'); } catch (e) {}
      window.__AI_MOCK_LOG.push(body);
      if (String(body.note || '').indexOf('MOCK429') >= 0) {
        return Promise.resolve(new Response(JSON.stringify({ error: '오늘 무료 한도를 다 썼어요.' }), { status: 429, headers: { 'Content-Type': 'application/json' } }));
      }
      return new Promise(function(resolve){
        setTimeout(function(){
          var fb = '빠진 점검 포인트\n· 펌프 전원을 차단한 뒤 잠금 표시(LOTO)를 했는지 적어 두세요.\n· 임펠러에 끼인 이물질이 무엇이었는지 한 줄 남기면 다음 점검에 도움이 됩니다.\n\n안전 주의\n· 밸브를 잠근 뒤에도 잔압이 남을 수 있으니 배수한 뒤 작업하세요.\n\n한 줄 요약\n지하 2층 배수펌프 임펠러 이물질 제거 후 정상 작동을 확인했습니다.';
          resolve(new Response(JSON.stringify({ ok: true, feedback: fb }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
        }, 700);
      });
    }
    return realFetch(url, opts);
  };
})();
