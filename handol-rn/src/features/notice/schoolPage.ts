/** 학교 공지 페이지에서 본문을 가리는 머리 배너 · 메뉴 · 떠 있는 버튼 · 챗봇(mlc-plugin) · 바닥글 (본교 · 생활관 템플릿) */
const SCHOOL_CHROME =
  '.head_container,.area_1,.area_2,.wrap_sub_visual,.sub_navi,.wrap_page_func,.userBtn,.user_container,.goTop,.footer_container,mlc-plugin';

/**
 * WebView 에 주입한다. 학교 도메인에서만 숨기고, 학교가 class 를 바꾸면 원래 페이지가 그대로 보인다.
 * [data-aos]: 학교의 스크롤 등장 효과는 배너가 있던 위치로 계산돼, 배너를 숨긴 낮은 화면에서는 본문이 안 나타난다.
 */
export const HIDE_SCHOOL_CHROME = `(function(){
  if (!/(^|\\.)tukorea\\.ac\\.kr$/.test(location.hostname)) return;
  var s = document.createElement('style');
  s.textContent = '${SCHOOL_CHROME}{display:none!important}body.sub{padding-top:0!important}.sub .wrap_contents{margin-top:0!important}[data-aos]{opacity:1!important;transform:none!important}';
  document.head.appendChild(s);
})();true;`;
