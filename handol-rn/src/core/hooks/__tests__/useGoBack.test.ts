import { renderHook } from '@testing-library/react-native';
import { router } from 'expo-router';
import { DEFAULT_BACK_FALLBACK, goBackOr, useGoBack } from '../useGoBack';

jest.mock('expo-router', () => ({
  router: { canGoBack: jest.fn(), back: jest.fn(), replace: jest.fn() },
}));

const mockRouter = router as unknown as { canGoBack: jest.Mock; back: jest.Mock; replace: jest.Mock };

beforeEach(() => jest.clearAllMocks());

describe('goBackOr', () => {
  it('쌓인 화면이 있으면 닫는다', () => {
    const nav = { canGoBack: () => true, back: jest.fn(), replace: jest.fn() };
    goBackOr(nav, '/user');
    expect(nav.back).toHaveBeenCalled();
    expect(nav.replace).not.toHaveBeenCalled();
  });
  it('쌓인 화면이 없으면 fallback 으로 바꾼다', () => {
    const nav = { canGoBack: () => false, back: jest.fn(), replace: jest.fn() };
    goBackOr(nav, '/user');
    expect(nav.replace).toHaveBeenCalledWith('/user');
  });
});

describe('useGoBack', () => {
  it('fallback 을 주지 않으면 홈으로 바꾼다', async () => {
    mockRouter.canGoBack.mockReturnValue(false);
    const { result } = await renderHook(() => useGoBack());
    result.current();
    expect(mockRouter.replace).toHaveBeenCalledWith(DEFAULT_BACK_FALLBACK);
    expect(DEFAULT_BACK_FALLBACK).toBe('/home');
  });
  it('쌓인 화면이 있으면 router.back', async () => {
    mockRouter.canGoBack.mockReturnValue(true);
    const { result } = await renderHook(() => useGoBack('/user'));
    result.current();
    expect(mockRouter.back).toHaveBeenCalled();
  });
});
