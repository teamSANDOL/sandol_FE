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

type Timing = { to: number; done?: (finished: boolean) => void };

/** Reanimated 공유값: 애니메이션이 도는 중에 새 값을 넣으면 앞의 콜백을 그 자리에서 false 로 부른다 (valueSetter.ts) */
const mockShared = (initial: unknown) => {
  let current = initial;
  let running: Timing | null = null;
  return {
    get value() {
      return current;
    },
    set value(next: unknown) {
      const previous = running;
      running = null;
      previous?.done?.(false);
      if (typeof next === 'object' && next !== null && 'to' in next) running = next as Timing;
      else current = next;
    },
    finish() {
      const ended = running;
      running = null;
      if (!ended) return;
      current = ended.to;
      ended.done?.(true);
    },
  };
};

type PanEvent = { changeY?: number; velocityY?: number };
const mockPan: Record<string, (e: PanEvent) => void> = {};

jest.mock('react-native-reanimated', () => {
  const { useRef } = jest.requireActual('react');
  return {
    __esModule: true,
    default: {},
    Easing: { out: () => undefined, cubic: undefined, bezier: () => undefined },
    cancelAnimation: (sv: { value: unknown }) => {
      sv.value = sv.value; // eslint-disable-line no-self-assign
    },
    runOnJS: (fn: unknown) => fn,
    scrollTo: (ref: unknown, x: number, y: number) => mockNative.scrollTo(ref, x, y),
    useAnimatedReaction: () => undefined,
    useAnimatedRef: () => useRef(null),
    useAnimatedScrollHandler: (h: { onScroll: (e: ScrollEvent) => void }) => {
      mockNative.onScroll = h.onScroll;
      return h.onScroll;
    },
    useSharedValue: (v: unknown) => {
      const ref = useRef(null);
      ref.current ??= mockShared(v);
      return ref.current;
    },
    withTiming: (to: number, _config: unknown, done?: Timing['done']): Timing => ({ to, done }),
  };
});
jest.mock('react-native-gesture-handler', () => {
  // 이어 부르는 설정(onStart, onChange ...)에 넘긴 콜백을 이름으로 모아 둔다
  const chain: object = new Proxy({}, { get: (_, name: string) => (fn: (e: PanEvent) => void) => { mockPan[name] = fn; return chain; } });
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
    expect(scroll.y.value).toBe(6);
  });

  it('붙잡지 않을 때는 목록 위치만 기록한다', async () => {
    const { scroll } = await renderSheet();
    userScrollsTo(40);
    expect(scroll.y.value).toBe(40);
    expect(mockNative.calls).toBe(0);
  });

  /** 상세 시트를 위로 끈다. 목록 내용은 420 이라 시트가 커질수록 밀릴 자리가 준다. 손가락은 목록도 같이 민다 */
  const dragUp = (height: { value: number }, steps: number) => {
    const layout = () => {
      mockNative.room = Math.max(420 - height.value, 0);
      if (mockNative.y > mockNative.room) userScrollsTo(mockNative.room);
    };
    layout();
    userScrollsTo(4); // 끌기로 인식되기 전에 목록이 먼저 밀린다
    mockPan.onStart({});
    for (let i = 0; i < steps; i++) {
      userScrollsTo(Math.min(mockNative.y + 3, mockNative.room));
      mockPan.onChange({ changeY: -10.1 });
      layout();
    }
  };
  const release = () => {
    mockPan.onEnd({ velocityY: 0 });
    mockPan.onFinalize({});
  };

  it('위로 끌고 X 로 닫고 다시 끄는 동작을 되풀이해도 멈추거나 꺼지지 않는다', async () => {
    const { height, scroll, animateTo } = await renderSheet();
    const sheet = height as unknown as { value: number; finish: () => void };
    for (let round = 0; round < 6; round++) {
      dragUp(sheet, 8);
      expect(scroll.locked.value).toBe(true);
      expect(mockNative.y).toBe(0); // 목록은 매번 제자리에 붙잡힌다
      release();
      // 홀수 번째는 시트가 멈추기 전에 X 를 누른다
      if (round % 2 === 0) sheet.finish();
      void animateTo(0.268);
      expect(scroll.locked.value).toBe(false);
      sheet.finish();
      // 패널이 바뀌어 새 목록이 붙고, 다른 건물을 눌러 다시 연다
      mockNative.y = 0;
      scroll.reset();
      void animateTo(0.55);
      sheet.finish();
    }
  });

  it('위로 끌었다 놓은 시트는 바로 아래로 끌어 내릴 수 있다', async () => {
    const { height, scroll } = await renderSheet();
    const sheet = height as unknown as { value: number; finish: () => void };
    mockNative.room = 35;
    mockNative.y = 0;
    mockPan.onStart({});
    userScrollsTo(3); // 끌기로 인식된 뒤 첫 이동에서 목록이 시트보다 먼저 밀린다
    mockPan.onChange({ changeY: -10 });
    expect(mockNative.y).toBe(0);
    release();
    sheet.finish();
    const before = sheet.value;
    mockPan.onStart({});
    mockPan.onChange({ changeY: 10 });
    expect(sheet.value).toBe(before - 10);
    expect(scroll.y.value).toBe(0);
  });

  it('목록을 맨 위까지 내린 뒤 이어서 끌면 시트가 끊기지 않고 내려간다', async () => {
    const { height, scroll } = await renderSheet();
    mockNative.room = 35;
    userScrollsTo(3);
    const before = height.value;
    mockPan.onStart({});
    mockPan.onChange({ changeY: 10 }); // 아직 목록이 맨 위가 아니라 목록이 움직인다
    expect(height.value).toBe(before);
    userScrollsTo(0);
    for (let i = 1; i <= 3; i++) {
      mockPan.onChange({ changeY: 10 });
      expect(height.value).toBe(before - 10 * i);
      expect(mockNative.y).toBe(0);
    }
    expect(scroll.y.value).toBe(0);
  });
});