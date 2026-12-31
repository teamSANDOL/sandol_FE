import { Linking } from 'react-native';
import { render } from '@testing-library/react-native';
import { showToast } from '@/design-system/components/toast';
import NoticeDetailScreen from '../screens/NoticeDetailScreen';

// 실제 라이브러리의 originWhitelist 거르기까지 거쳐야 기기와 같은 경로가 된다
const { createOnShouldStartLoadWithRequest } = require('react-native-webview/lib/WebViewShared');

let mockProps: any;
jest.mock('react-native-webview', () => ({
  WebView: (props: any) => {
    mockProps = props;
    return null;
  },
}));
jest.mock('expo-router', () => ({
  router: { dismissTo: jest.fn() },
  useLocalSearchParams: () => ({ id: '1' }),
}));
jest.mock('@/core/hooks/useHardwareBack', () => ({ useHardwareBack: jest.fn() }));
jest.mock('@/design-system', () => ({ AppTopBar: () => null, LoadingIndicator: () => null, colors: {} }));
jest.mock('@/design-system/components/toast', () => ({ showToast: jest.fn() }));
jest.mock('../api', () => ({ cachedNotice: () => ({ url: 'https://www.tukorea.ac.kr/notice/1' }) }));
jest.mock('../storage', () => ({ useBookmarks: () => [] }));
jest.mock('../components/NoticeIcons', () => ({ RefreshIcon: () => null }));

/** 원문을 열고, 네이티브가 묻는 이동 요청을 라이브러리와 같은 경로로 보낸다. 허용했는지를 돌려준다 */
async function renderNotice() {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await render(<NoticeDetailScreen />);
  const load = jest.fn();
  const handle = createOnShouldStartLoadWithRequest(load, mockProps.originWhitelist, mockProps.onShouldStartLoadWithRequest);
  const request = async (url: string, isTopFrame?: boolean) => {
    handle({ nativeEvent: { url, isTopFrame, lockIdentifier: 1 } });
    await jest.advanceTimersByTimeAsync(1000);
    return load.mock.lastCall[0];
  };
  return { open, request };
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
});
afterEach(() => jest.useRealTimers());

test('원문의 about:blank iframe 은 토스트 없이 두고, tel: · mailto: 링크는 앱 밖으로 연다', async () => {
  const { open, request } = await renderNotice();

  expect(await request('about:blank', false)).toBe(true);
  expect(showToast).not.toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();

  expect(await request('tel:031-000-0000', false)).toBe(false);
  expect(await request('mailto:a@tukorea.ac.kr', false)).toBe(false);
  expect(open.mock.calls).toEqual([['tel:031-000-0000'], ['mailto:a@tukorea.ac.kr']]);
});

// iOS 는 최상위면 true 를, Android 는 값을 안 보내거나 늘 true 를 보낸다
test.each([true, undefined])('최상위 about:blank 는 알림 없이 막아 공지를 그대로 둔다 (isTopFrame %s)', async (isTopFrame) => {
  const { open, request } = await renderNotice();
  expect(await request('about:blank', isTopFrame)).toBe(false);
  expect(showToast).not.toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();
});

test('하위 프레임이라도 about:blank 를 변형한 주소는 알림 없이 막는다', async () => {
  const { open, request } = await renderNotice();
  expect(await request('about:blank#fragment', false)).toBe(false);
  expect(showToast).not.toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();
});
