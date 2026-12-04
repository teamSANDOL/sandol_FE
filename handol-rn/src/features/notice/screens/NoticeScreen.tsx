import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { AppTopBar, ErrorRetryView, GradientBackground, HText, LoadingIndicator, colors, metrics, spacing } from '@/design-system';
import type { NoticePage } from '../api';
import { FilterChips, SearchBox } from '../components/NoticeHeader';
import { NoticeList } from '../components/NoticeList';
import { refreshNoticeFirstPage, useNoticeList } from '../hooks';
import { filterNotices, isKeywordFilter, type Notice, type NoticeFilter } from '../model';
import { loadBookmarks, markSeen, useBookmarks } from '../storage';

/** 지금 불러와 있는 공지(전체 · 생활관) */
function loadedNotices(client: ReturnType<typeof useQueryClient>): Notice[] {
  return [false, true].flatMap(
    (isDormitory) =>
      client.getQueryData<InfiniteData<NoticePage>>(['notice', 'list', isDormitory])?.pages.flatMap((p) => p.items) ?? [],
  );
}

/** 거른 결과가 이 건수보다 적으면 스크롤을 기다리지 않고 다음 페이지를 더 불러온다 */
const AUTO_FILL_MIN = 10;
/** 자동으로 더 불러오는 상한(페이지). 그 뒤로는 사용자가 스크롤할 때만 부른다 */
const AUTO_FILL_MAX_PAGES = 10;

/** 공지 목록 (전체 · 분류 · 생활관). 분류와 검색은 지금까지 불러온 목록 안에서 거른다. */
function ListTab({ filter, query }: { filter: NoticeFilter; query: string }) {
  const isDormitory = filter === 'dormitory';
  const list = useNoticeList(isDormitory);
  const client = useQueryClient();
  /** 당겨서 새로고침 중일 때만 스피너를 돌린다(배경 재요청에는 띄우지 않는다) */
  const [pulling, setPulling] = useState(false);
  const items = useMemo(
    () => filterNotices(list.data?.pages.flatMap((p) => p.items) ?? [], filter, query),
    [list.data, filter, query],
  );
  const narrowed = isKeywordFilter(filter) || query.trim() !== '';
  const pageCount = list.data?.pages.length ?? 0;
  // 거른 결과가 화면을 못 채우면 스크롤할 일이 없어 다음 페이지가 영영 안 불린다. 몇 페이지까지는 알아서 더 부른다.
  const shouldAutoFill =
    narrowed &&
    items.length < AUTO_FILL_MIN &&
    pageCount < AUTO_FILL_MAX_PAGES &&
    list.hasNextPage &&
    !list.isFetching &&
    !list.isFetchNextPageError;
  useEffect(() => {
    if (shouldAutoFill) void list.fetchNextPage({ cancelRefetch: false });
  }, [shouldAutoFill, pageCount, list.fetchNextPage]);
  if (list.isPending) {
    return (
      <View style={styles.center}>
        <LoadingIndicator />
      </View>
    );
  }
  // 다음 페이지만 실패하면 불러온 목록은 그대로 둔다(Flutter loadNextPage 는 실패를 삼킨다)
  if (!list.data) return <ErrorRetryView title="공지사항을 불러올 수 없습니다." onRetry={() => void list.refetch()} />;
  // 거르지 않았을 때만 서버가 센 전체 건수를 그대로 보여 준다.
  const total = narrowed ? items.length : (list.data.pages.at(-1)?.total ?? 0);
  return (
    <NoticeList
      items={items}
      total={total}
      isLoadingMore={list.isFetchingNextPage}
      onEndReached={() => {
        if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage({ cancelRefetch: false });
      }}
      scrollResetKey={filter}
      isRefreshing={pulling}
      onRefresh={() => {
        setPulling(true);
        void refreshNoticeFirstPage(client, isDormitory).finally(() => setPulling(false));
      }}
    />
  );
}

function SavedTab({ query }: { query: string }) {
  const items = filterNotices(useBookmarks(), 'saved', query);
  return <NoticeList items={items} total={items.length} emptyText="저장한 공지가 없습니다." />;
}

/** 공지사항 탭 (Figma 공지사항2): 검색창 · 분류 칩 · 공지별 카드 */
export default function NoticeScreen() {
  const [filter, setFilter] = useState<NoticeFilter>('all');
  const [query, setQuery] = useState('');
  const client = useQueryClient();

  useEffect(() => {
    void loadBookmarks();
  }, []);

  // 목록을 떠나면(다른 화면·탭으로 이동, 앱이 백그라운드로) 불러온 공지를 '본 공지'로 남긴다.
  useFocusEffect(
    useCallback(() => {
      const sub = AppState.addEventListener('change', (s) => {
        if (s === 'background') void markSeen(loadedNotices(client));
      });
      return () => {
        sub.remove();
        void markSeen(loadedNotices(client));
      };
    }, [client]),
  );

  return (
    <GradientBackground>
      <AppTopBar
        title="공지사항"
        titleNode={<HText variant="title">공지사항</HText>}
        onBack={() => router.navigate('/home')}
        backgroundColor={colors.transparent}
      />
      <View style={styles.search}>
        <SearchBox value={query} onChange={setQuery} />
      </View>
      <View style={styles.chips}>
        <FilterChips selected={filter} onSelect={setFilter} />
      </View>
      <View style={styles.flex}>
        {/* 같은 목록(전체 공지) 안에서 분류를 바꿀 땐 다시 만들지 않는다(다시 만들면 불러온 페이지를 전부 다시 받는다). 스크롤만 맨 위로. */}
        {filter === 'saved' ? <SavedTab query={query} /> : <ListTab key={String(filter === 'dormitory')} filter={filter} query={query} />}
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  search: { paddingHorizontal: metrics.pageGutter, paddingTop: 38 },
  chips: { paddingHorizontal: metrics.pageGutter, paddingTop: 12 },
});
