import { useCallback } from 'react';
import { router, type Href } from 'expo-router';

/** 쌓인 화면이 없을 때(알림 · 링크로 바로 열림) 뒤로가 갈 곳 */
export const DEFAULT_BACK_FALLBACK: Href = '/home';

export type BackNavigator = { canGoBack: () => boolean; back: () => void; replace: (href: Href) => void };

/** 쌓인 화면이 있으면 닫고, 없으면 fallback 으로 바꾼다 */
export function goBackOr(navigator: BackNavigator, fallback: Href): void {
  if (navigator.canGoBack()) navigator.back();
  else navigator.replace(fallback);
}

/** 상단 바 뒤로 기본 동작 */
export function useGoBack(fallback: Href = DEFAULT_BACK_FALLBACK): () => void {
  return useCallback(() => goBackOr(router, fallback), [fallback]);
}
