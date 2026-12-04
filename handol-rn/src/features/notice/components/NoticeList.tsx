import { useCallback, useEffect, useRef } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { router, useScrollToTop } from 'expo-router';
import { HText, LoadingIndicator, colors, metrics, spacing } from '@/design-system';
import { isNewNotice, keyOf, newCutoff, type Notice } from '../model';
import { toggleBookmark, useBookmarks, useSeen } from '../storage';
import { NoticeCard } from './NoticeCard';
import { SummaryRow } from './NoticeHeader';

/** 목록 끝에서 이만큼(px) 안으로 스크롤하면 다음 페이지를 부른다(Flutter _pagingController) */
const LOAD_MORE_EXTENT = 300;

/** 요약 줄('최신 공지 · 총 N건 · 최신순') 아래에 공지 카드를 늘어놓는다. */
export function NoticeList({
  items,
  total,
  isLoadingMore = false,
  onEndReached,
  onRefresh,
  isRefreshing = false,
  emptyText = '공지사항이 없습니다.',
  scrollResetKey,
}: {
  items: Notice[];
  total: number;
  isLoadingMore?: boolean;
  onEndReached?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  emptyText?: string;
  /** 이 값이 바뀌면 목록을 맨 위로 올린다(분류 전환) */
  scrollResetKey?: string;
}) {
  const listRef = useRef<FlatList<Notice>>(null);
  // 공지 탭을 다시 누르면 맨 위로
  useScrollToTop(listRef);
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [scrollResetKey]);
  const bookmarks = useBookmarks();
  const seen = useSeen();
  const cutoff = newCutoff();
  const open = useCallback((n: Notice) => router.push({ pathname: '/notice/detail', params: { id: keyOf(n) } }, { dangerouslySingular: true }), []);

  return (
    <FlatList
      ref={listRef}
      data={items}
      keyExtractor={keyOf}
      contentContainerStyle={styles.content}
      // 검색 중에도 카드·북마크가 첫 탭에 눌리고, 스크롤하면 키보드가 내려간다
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ItemSeparatorComponent={Gap}
      ListHeaderComponent={<SummaryRow total={total} />}
      ListEmptyComponent={
        // 더 불러오는 중이면 '없음' 대신 아래 진행 표시만 보인다
        isLoadingMore ? undefined : <HText variant="caption" tone="muted" style={styles.empty}>
          {emptyText}
        </HText>
      }
      ListFooterComponent={
        isLoadingMore ? (
          <View style={styles.more}>
            <LoadingIndicator />
          </View>
        ) : undefined
      }
      // 스크롤할 때만 확인한다: 사용자가 스크롤하기 전엔 다음 페이지를 부르지 않는다
      onScroll={
        onEndReached
          ? ({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
              if (contentSize.height - layoutMeasurement.height - contentOffset.y <= LOAD_MORE_EXTENT) onEndReached();
            }
          : undefined
      }
      scrollEventThrottle={16}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[colors.primary]} progressBackgroundColor={colors.background} />
        ) : undefined
      }
      renderItem={({ item }) => (
        <NoticeCard
          notice={item}
          isSaved={bookmarks.some((b) => b.id === item.id)}
          isNew={isNewNotice(item, seen, cutoff)}
          onToggleSaved={() => void toggleBookmark(item)}
          onPress={() => open(item)}
        />
      )}
    />
  );
}

const Gap = () => <View style={{ height: spacing.sm }} />;

const styles = StyleSheet.create({
  content: { paddingHorizontal: metrics.pageGutter, paddingTop: spacing.md, paddingBottom: spacing.xl },
  empty: { textAlign: 'center', paddingVertical: 60 },
  more: { padding: spacing.md, alignItems: 'center' },
});
