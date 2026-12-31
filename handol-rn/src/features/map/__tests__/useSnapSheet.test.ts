import { renderHook } from '@testing-library/react-native';
import { useSnapSheet } from '../useSnapSheet';

type ScrollEvent = { contentOffset: { y: number }; contentSize: { height: number }; layoutMeasurement: { height: number } };

/**
 * RN iOS 스크롤 뷰(RCTScrollViewComponentView)의 scrollTo 를 흉내 낸다. 목록 끝으로 자른 목표와 지금 위치가
 * 다르면 옮긴 뒤 onScroll 을 같은 스레드에서 바로 다시 부르고, 위치는 화면 픽셀(1/3pt)로 맞춘다.
 */
const mockNative = {
  y: 0,
  /** 목록이 밀릴 수 있는 거리 (내용 높이 - 보이는 높이) */
  room: 0,
  calls: 0,
  onScroll: undefined as ((e: ScrollEvent) => void) | undefined,
  emit() {
    mockNative.onScroll?.({ contentOffset: { y: mockNative.y }, contentSize: { height: 400 + mockNative.room }, layoutMeasurement: { height: 400 } });
  },
  scrollTo(_ref: unknown, _x: number, to: number) {
    mockNative.calls += 1;
    const target = Math.min(to, Math.max(mockNative.room, 0.01));
    if (mockNative.y === target) return;
    mockNative.y = Math.round(target * 3) / 3;
    mockNative.emit();
  },
};

jest.mock('react-native-reanimated', () => {
  const { useRef } = jest.requireActual('react');
  return {
    __esModule: true,
    default: {},
    Easing: { out: () => undefined, cubic: undefined, bezier: () => undefined },
    cancelAnimation: () => undefined,
    runOnJS: (fn: unknown) => fn,
    scrollTo: (ref: unknown, x: number, y: number) => mockNative.scrollTo(ref, x, y),
    useAnimatedReaction: () => undefined,
    useAnimatedRef: () => useRef(null),
    useAnimatedScrollHandler: (h: { onScroll: (e: ScrollEvent) => void }) => {
      mockNative.onScroll = h.onScroll;
      return h.onScroll;
    },
    useSharedValue: (v: unknown) => useRef({ value: v }).current,
    withTiming: (v: unknown) => v,
  };
});
jest.mock('react-native-gesture-handler', () => {
  const chain: object = new Proxy({}, { get: () => () => chain });
  return { Gesture: { Pan: () => chain, Native: () => chain } };
});

const userScrollsTo = (y: number) => {
  mockNative.y = y;
  mockNative.emit();
};

async function renderSheet() {
  const { result } = await renderHook(() => useSnapSheet({ bodyH: 700, initialFrac: 0.55, initialMaxFrac: 0.9 }));
  return result.current;
}

describe('시트를 끄는 동안 목록 붙잡기', () => {
  beforeEach(() => {
    mockNative.calls = 0;
    mockNative.room = 0;
  });

  it('시트가 커져 목록이 다 들어가도 붙잡기가 끝없이 되풀이되지 않는다', async () => {
    const { scroll } = await renderSheet();
    scroll.y.value = 6;
    scroll.locked.value = true;
    scroll.lockY.value = 6; // 끌기 직전에 목록이 6 만큼 밀려 있었는데, 이제 밀릴 자리가 없다
    expect(() => userScrollsTo(4)).not.toThrow();
    expect(mockNative.y).toBe(0);
    // 목록 위치도 맨 위로 맞아야 다음에 아래로 끌 때 시트가 내려간다
    expect(scroll.y.value).toBe(0);
    expect(scroll.lockY.value).toBe(0);
  });

  it('붙잡을 위치가 화면 픽셀과 어긋나도 끝없이 되풀이되지 않는다', async () => {
    const { scroll } = await renderSheet();
    mockNative.room = 100;
    scroll.locked.value = true;
    scroll.lockY.value = 6.1;
    expect(() => userScrollsTo(9)).not.toThrow();
    expect(mockNative.y).toBe(6);
    expect(mockNative.calls).toBe(1);
  });

  it('붙잡는 동안 목록이 밀릴 때마다 제자리로 되돌린다', async () => {
    const { scroll } = await renderSheet();
    mockNative.room = 100;
    scroll.locked.value = true;
    scroll.lockY.value = 6;
    userScrollsTo(9);
    expect(mockNative.y).toBe(6);
    userScrollsTo(12);
    expect(mockNative.y).toBe(6);
    expect(scroll.y.value).toBe(0);
  });

  it('붙잡지 않을 때는 목록 위치만 기록한다', async () => {
    const { scroll } = await renderSheet();
    userScrollsTo(40);
    expect(scroll.y.value).toBe(40);
    expect(mockNative.calls).toBe(0);
  });
});
