import { infiniteQueryOptions, useInfiniteQuery, type QueryClient } from '@tanstack/react-query';
import { fetchNoticePage, NOTICE_PAGE_SIZE, rememberNotices } from './api';

const noticeListKey = (isDormitory: boolean) => ['notice', 'list', isDormitory] as const;

const noticeListOptions = (isDormitory: boolean) =>
  infiniteQueryOptions({
    queryKey: noticeListKey(isDormitory),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = await fetchNoticePage(isDormitory, pageParam);
      rememberNotices(page.items);
      return page;
    },
    getNextPageParam: (last) => (last.items.length >= NOTICE_PAGE_SIZE ? last.page + 1 : undefined),
  });

/** 일반 공지 / 생활관 공지 (같은 로직이라 isDormitory 로 나눈다) */
export function useNoticeList(isDormitory: boolean) {
  return useInfiniteQuery({
    ...noticeListOptions(isDormitory),
    // 앱 복귀 때 다시 받으면 불러 둔 페이지를 전부 차례로 다시 받는다. 당겨서 새로고침은 1페이지만 받는다.
    refetchOnWindowFocus: false,
  });
}

/**
 * 당겨서 새로고침: 1페이지만 다시 받아, 받는 데 성공했을 때만 뒤쪽 페이지를 버린다(Flutter NoticeListNotifier.refresh).
 * 실패하면 불러 둔 페이지를 그대로 두고 오류는 쿼리 상태에만 남긴다.
 */
export async function refreshNoticeFirstPage(client: QueryClient, isDormitory: boolean): Promise<void> {
  await client.infiniteQuery({ ...noticeListOptions(isDormitory), pages: 1, staleTime: 0 }).catch(() => undefined);
}
