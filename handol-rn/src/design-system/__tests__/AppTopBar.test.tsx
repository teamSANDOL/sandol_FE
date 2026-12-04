import { BackHandler } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useHardwareBack } from '@/core/hooks/useHardwareBack';
import { router } from 'expo-router';
import { AppTopBar } from '../components/AppTopBar';

jest.mock('expo-router', () => ({
  router: { canGoBack: jest.fn(), back: jest.fn(), replace: jest.fn(), push: jest.fn() },
  // 포커스 상태로 본다: 포커스 효과를 일반 effect 로 돌린다
  useFocusEffect: (effect: () => void | (() => void)) => require('react').useEffect(effect, [effect]),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const mockRouter = router as unknown as { canGoBack: jest.Mock; back: jest.Mock; replace: jest.Mock };

type Listener = () => boolean;
let listeners: Listener[] = [];

beforeEach(() => {
  jest.clearAllMocks();
  listeners = [];
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, listener) => {
    listeners.push(listener as Listener);
    return { remove: jest.fn() };
  });
});

afterEach(() => jest.restoreAllMocks());

/** BackHandler 처럼 마지막에 등록된 것부터 부르고, true 를 돌려준 데서 멈춘다 */
function pressHardwareBack(): boolean {
  return [...listeners].reverse().some((l) => l());
}

/** 열린 바텀시트 대역 (HandolBottomSheet 도 같은 훅으로 visible 일 때만 듣는다) */
function OpenSheet({ onClose }: { onClose: () => void }) {
  useHardwareBack(() => {
    onClose();
    return true;
  });
  return null;
}

describe('AppTopBar 뒤로', () => {
  it('onBack 이 없으면 쌓인 화면이 없을 때 홈으로 바꾼다', async () => {
    mockRouter.canGoBack.mockReturnValue(false);
    await render(<AppTopBar title="약관" showUser={false} />);
    await fireEvent.press(screen.getByRole('button', { name: '뒤로' }));
    expect(mockRouter.replace).toHaveBeenCalledWith('/home');
  });
  it('backFallback 을 주면 그곳으로, 쌓인 화면이 있으면 router.back', async () => {
    mockRouter.canGoBack.mockReturnValue(false);
    await render(<AppTopBar title="회원탈퇴" showUser={false} backFallback="/user" />);
    await fireEvent.press(screen.getByRole('button', { name: '뒤로' }));
    expect(mockRouter.replace).toHaveBeenCalledWith('/user');
    mockRouter.canGoBack.mockReturnValue(true);
    await fireEvent.press(screen.getByRole('button', { name: '뒤로' }));
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });
  it('onBack 을 주면 그 동작만 부른다', async () => {
    const onBack = jest.fn();
    await render(<AppTopBar title="학식" showUser={false} onBack={onBack} />);
    await fireEvent.press(screen.getByRole('button', { name: '뒤로' }));
    expect(onBack).toHaveBeenCalled();
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });
  it('onBack 이 null 이면 뒤로 버튼이 없다', async () => {
    await render(<AppTopBar title="한돌이" showUser={false} onBack={null} />);
    expect(screen.queryByRole('button', { name: '뒤로' })).toBeNull();
  });
});

describe('AppTopBar 시스템 뒤로', () => {
  it('딥링크로 처음 열려 쌓인 화면이 없으면 backFallback 으로 바꾼다', async () => {
    mockRouter.canGoBack.mockReturnValue(false);
    await render(<AppTopBar title="약관" showUser={false} backFallback="/user" />);
    expect(pressHardwareBack()).toBe(true);
    expect(mockRouter.replace).toHaveBeenCalledWith('/user');
  });
  it('쌓인 화면이 있으면 router.back', async () => {
    mockRouter.canGoBack.mockReturnValue(true);
    await render(<AppTopBar title="약관" showUser={false} />);
    expect(pressHardwareBack()).toBe(true);
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });
  it('시트가 열려 있으면 시트가 먼저 닫히고 화면은 그대로다', async () => {
    const onClose = jest.fn();
    await render(
      <>
        <AppTopBar title="홈" showUser={false} />
        <OpenSheet onClose={onClose} />
      </>,
    );
    expect(pressHardwareBack()).toBe(true);
    expect(onClose).toHaveBeenCalled();
    expect(mockRouter.back).not.toHaveBeenCalled();
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });
  it('onBack 을 직접 준 화면은 시스템 뒤로를 가로채지 않는다(탭 셸이 처리)', async () => {
    await render(<AppTopBar title="학식" showUser={false} onBack={jest.fn()} />);
    expect(listeners).toHaveLength(0);
  });
});
