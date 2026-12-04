import { HIDE_SCHOOL_CHROME } from '../schoolPage';

const run = (hostname: string): string[] => {
  const added: string[] = [];
  const document = { createElement: () => ({ textContent: '' }), head: { appendChild: (s: { textContent: string }) => added.push(s.textContent) } };
  new Function('location', 'document', HIDE_SCHOOL_CHROME)({ hostname }, document);
  return added;
};

describe('HIDE_SCHOOL_CHROME', () => {
  it('학교 도메인에서만 머리 · 떠 있는 버튼을 숨긴다', () => {
    for (const host of ['www.tukorea.ac.kr', 'dorm.tukorea.ac.kr']) expect(run(host)[0]).toContain('.goTop');
    // 떠 있는 챗봇과, 숨긴 배너 높이만큼 남던 위 여백
    expect(run('www.tukorea.ac.kr')[0]).toContain('mlc-plugin');
    expect(run('www.tukorea.ac.kr')[0]).toContain('body.sub{padding-top:0!important}');
    expect(run('dorm.tukorea.ac.kr')[0]).toContain('.sub .wrap_contents{margin-top:0!important}');
    // 배너를 숨기면 AOS 가 처음 계산한 위치가 어긋나, 낮은 화면에서 본문이 투명하게 남는다
    expect(run('www.tukorea.ac.kr')[0]).toContain('[data-aos]{opacity:1!important;transform:none!important}');
    expect(run('eviltukorea.ac.kr')).toHaveLength(0);
    expect(run('example.com')).toHaveLength(0);
  });
});
