import { metrics } from './tokens';

/** 보이는 크기 size 를 누르는 칸 44 로 채우려면 한쪽에 더할 여백 */
export function touchPadFor(size: number): number {
  return Math.max(0, (metrics.minTouch - size) / 2);
}

export type TouchInsets = { top: number; bottom: number; left: number; right: number };

/** width x height 칸의 누르는 영역을 44x44 로 넓히는 hitSlop */
export function touchHitSlop(width: number, height: number = width): TouchInsets {
  const x = touchPadFor(width);
  const y = touchPadFor(height);
  return { top: y, bottom: y, left: x, right: x };
}

/** 위아래만 넓히는 hitSlop. 글자 버튼처럼 폭은 이미 넉넉하고 줄 높이만 낮은 곳에 쓴다 */
export function touchHitSlopY(height: number): TouchInsets {
  const y = touchPadFor(height);
  return { top: y, bottom: y, left: 0, right: 0 };
}
