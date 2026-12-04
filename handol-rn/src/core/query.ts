import { AppState } from 'react-native';
import { focusManager, QueryCache, QueryClient } from '@tanstack/react-query';

// RN 에는 창 포커스가 없어 앱이 앞으로 돌아온 순간을 포커스로 알려 준다. 오래된(staleTime 지난) 쿼리만 다시 받는다
focusManager.setEventListener((handleFocus) => {
  const sub = AppState.addEventListener('change', (state) => handleFocus(state === 'active'));
  return () => sub.remove();
});

/** 앱 전역 서버 상태 캐시. 개발 빌드에서는 실패한 쿼리를 Metro 로그로 남긴다. */
export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (__DEV__) console.warn('[query]', JSON.stringify(query.queryKey), error instanceof Error ? `${error.name}: ${error.message}\n${(error.stack ?? '').split('\n').slice(0, 6).join('\n')}` : String(error));
    },
  }),
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
    },
  },
});
