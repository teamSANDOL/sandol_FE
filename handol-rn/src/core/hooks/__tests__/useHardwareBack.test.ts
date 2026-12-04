import { BackHandler } from 'react-native';
import { renderHook } from '@testing-library/react-native';
import { useHardwareBack } from '../useHardwareBack';

// 포커스 상태로 본다: 포커스 효과를 일반 effect 로 돌린다
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => void | (() => void)) => require('react').useEffect(effect, [effect]),
}));

type Listener = () => boolean;
let listeners: Listener[] = [];
const remove = jest.fn();

beforeEach(() => {
  listeners = [];
  remove.mockClear();
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, listener) => {
    listeners.push(listener as Listener);
    return { remove };
  });
});

afterEach(() => jest.restoreAllMocks());

describe('useHardwareBack', () => {
  it('enabled 면 등록하고, 늘 최신 handler 를 부른다', async () => {
    const first = jest.fn(() => true);
    const second = jest.fn(() => false);
    const { rerender } = await renderHook<void, { handler: () => boolean }>(({ handler }) => useHardwareBack(handler), { initialProps: { handler: first } });
    expect(listeners).toHaveLength(1);
    await rerender({ handler: second });
    expect(listeners[0]()).toBe(false);
    expect(second).toHaveBeenCalled();
    expect(first).not.toHaveBeenCalled();
  });
  it('enabled 가 false 면 듣지 않고, 꺼지면 해제한다', async () => {
    const { rerender } = await renderHook<void, { enabled: boolean }>(({ enabled }) => useHardwareBack(() => true, enabled), { initialProps: { enabled: false } });
    expect(listeners).toHaveLength(0);
    await rerender({ enabled: true });
    expect(listeners).toHaveLength(1);
    await rerender({ enabled: false });
    expect(remove).toHaveBeenCalledTimes(1);
  });
  it('나중에 켜진 처리(열린 시트)가 나중에 등록돼 먼저 불린다', async () => {
    const screenBack = jest.fn(() => false);
    const sheetBack = jest.fn(() => true);
    const { rerender } = await renderHook<void, { isSheetOpen: boolean }>(
      ({ isSheetOpen }) => {
        useHardwareBack(screenBack);
        useHardwareBack(sheetBack, isSheetOpen);
      },
      { initialProps: { isSheetOpen: false } },
    );
    await rerender({ isSheetOpen: true });
    expect(listeners).toHaveLength(2);
    // BackHandler 는 마지막에 등록된 것부터 부른다
    expect(listeners[listeners.length - 1]()).toBe(true);
    expect(sheetBack).toHaveBeenCalled();
    expect(screenBack).not.toHaveBeenCalled();
  });
});
