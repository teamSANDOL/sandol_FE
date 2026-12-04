import { touchHitSlop, touchHitSlopY, touchPadFor } from '../touch';

describe('touchPadFor', () => {
  it('44 보다 작으면 모자란 만큼의 반을 위아래(좌우)에 더한다', () => {
    expect(touchPadFor(32)).toBe(6);
    expect(touchPadFor(39)).toBe(2.5);
  });
  it('44 이상이면 여백이 없다', () => {
    expect(touchPadFor(44)).toBe(0);
    expect(touchPadFor(48)).toBe(0);
  });
});

describe('touchHitSlop', () => {
  it('정사각 아이콘은 사방이 같다', () => {
    expect(touchHitSlop(20)).toEqual({ top: 12, bottom: 12, left: 12, right: 12 });
  });
  it('사각 아이콘(지도 뒤로 32x22)은 가로 · 세로를 따로 맞춘다', () => {
    expect(touchHitSlop(32, 22)).toEqual({ top: 11, bottom: 11, left: 6, right: 6 });
  });
});

describe('touchHitSlopY', () => {
  it('위아래만 넓히고 좌우는 0 이다', () => {
    expect(touchHitSlopY(16)).toEqual({ top: 14, bottom: 14, left: 0, right: 0 });
    expect(touchHitSlopY(44)).toEqual({ top: 0, bottom: 0, left: 0, right: 0 });
  });
});
