import { fireEvent, render, screen } from '@testing-library/react-native';
import { ToggleRow } from '../components/UserRows';

jest.mock('expo-router', () => ({ router: { push: jest.fn() }, useFocusEffect: jest.fn() }));
// 디자인 시스템 전체를 불러오므로 reanimated 는 그림만 그리는 최소 대역으로 바꾼다(애니메이션은 검사하지 않는다)
jest.mock('react-native-reanimated', () => {
  const RN = require('react-native');
  const identity = (v: unknown) => v;
  const animated = { View: RN.View, ScrollView: RN.ScrollView, Text: RN.Text, createAnimatedComponent: identity };
  const known: Record<string, unknown> = {
    __esModule: true,
    default: animated,
    ...animated,
    useSharedValue: (v: unknown) => ({ value: v }),
    useAnimatedStyle: () => ({}),
    useAnimatedRef: () => ({ current: null }),
    interpolateColor: () => 'transparent',
  };
  // 그 밖의 함수(withTiming · Easing.* 등)는 받은 값을 그대로 돌려준다
  const fallback = (): unknown => new Proxy(identity, { get: () => fallback() });
  return new Proxy(known, { get: (target, prop: string) => (prop in target ? target[prop] : fallback()) });
});

describe('ToggleRow 접근성', () => {
  it('줄 전체가 switch 역할이고 checked 를 알린다. 스위치 그림에는 역할이 겹치지 않는다', async () => {
    const onChange = jest.fn();
    await render(<ToggleRow icon="myBell" label="푸시 알림" value onChange={onChange} />);
    const rows = screen.getAllByRole('switch');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toBeChecked();
    await fireEvent.press(rows[0]);
    expect(onChange).toHaveBeenCalledWith(false);
  });
});
