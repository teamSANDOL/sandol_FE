import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppTopBar,
  ErrorRetryView,
  GradientScrollView,
  HandolCard,
  HandolSearchField,
  HText,
  LoadingIndicator,
  colors,
  metrics,
  spacing,
} from '@/design-system';
import { OrganizationNodeCard } from '../components/OrganizationNodeCard';
import { OrganizationSearchResultCard } from '../components/OrganizationSearchResultCard';
import { useOrganizationTree } from '../hooks';
import { searchOrganizationTree, type OrganizationGroup } from '../model';

/** 시안 Frame 2147234888 의 모서리 */
const CARD_RADIUS = 16;
/** 카드 안쪽 좌우 21 · 위아래 33 (Figma 2:5993 안 2:5994 x21 y33) */
const CARD_PADDING = { paddingHorizontal: 21, paddingVertical: 33 } as const;
/** 대표연락처 묶음 → 그룹 목록 32 (Figma 2:5995 끝 78 → 2:6011 110) */
const TREE_GROUP_GAP = 32;
/** 검색칸 → 카드 21 (Figma 2:5988 끝 171 → 2:5993 192) */
const SEARCH_TO_CARD = 21;
/** 뒤로 아이콘 → 제목 21 (Figma 2:6043: 아이콘 24, 제목 x45) */
const TITLE_GAP = 21;

/**
 * 학과/부서 조직도 (Figma 2158:882).
 * 검색창 아래 카드 하나에 트리를 담는다. 검색어가 있으면 트리 대신 같은 카드에 부분일치 결과를 보여준다.
 */
export default function OrganizationTreeScreen() {
  const [query, setQuery] = useState('');
  const tree = useOrganizationTree();
  /** 당겨서 새로고침 중일 때만 스피너를 돌린다(들어올 때의 배경 재요청에는 띄우지 않는다) */
  const [pulling, setPulling] = useState(false);
  const q = query.trim();

  return (
    <View style={styles.root}>
      <AppTopBar
        title="학과/부서 조직도"
        titleNode={<HText variant="title">학과/부서 조직도</HText>}
        titleGap={TITLE_GAP}
      />
      <GradientScrollView
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        onRefresh={() => {
          setPulling(true);
          void tree.refetch().finally(() => setPulling(false));
        }}
        isRefreshing={pulling}
        contentContainerStyle={styles.content}
      >
        <SearchField value={query} onChange={setQuery} />
        <View style={{ height: SEARCH_TO_CARD }} />
        {tree.isPending ? (
          <View style={{ paddingTop: 60, alignItems: 'center' }}>
            <LoadingIndicator />
          </View>
        ) : tree.isError || !tree.data ? (
          <ErrorRetryView title="조직도를 불러오지 못했어요" onRetry={() => void tree.refetch()} />
        ) : q ? (
          <SearchResultCard root={tree.data} query={q} />
        ) : (
          <TreeCard root={tree.data} />
        )}
      </GradientScrollView>
    </View>
  );
}

/** 돋보기 + 입력칸 (2158:884, 높이 51 · Figma 2:5988) */
function SearchField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <HandolSearchField
      value={value}
      onChange={onChange}
      placeholder="학과 또는 부서 이름 검색"
      accessibilityLabel="학과 또는 부서 이름 검색"
      autoCorrect={false}
    />
  );
}

/** 최상위 부서(대표연락처)와 그룹 목록 (2158:891) */
function TreeCard({ root }: { root: OrganizationGroup }) {
  const units = root.children.filter((c) => c.kind === 'unit');
  const groups = root.children.filter((c) => c.kind === 'group');
  return (
    <HandolCard borderRadius={CARD_RADIUS} contentStyle={[CARD_PADDING, { gap: TREE_GROUP_GAP }]}>
      {units.map((u, i) => (
        <OrganizationNodeCard key={`${u.name}-${i}`} node={u} />
      ))}
      {groups.length > 0 && (
        <View style={{ marginVertical: -10 }}>
          {groups.map((g, i) => (
            <OrganizationNodeCard key={`${g.name}-${i}`} node={g} />
          ))}
        </View>
      )}
    </HandolCard>
  );
}

function SearchResultCard({ root, query }: { root: OrganizationGroup; query: string }) {
  const results = searchOrganizationTree(root, query);
  return (
    <HandolCard borderRadius={CARD_RADIUS} contentStyle={[CARD_PADDING, { gap: spacing.md }]}>
      {results.length === 0 ? (
        <HText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
          검색 결과가 없습니다.
        </HText>
      ) : (
        results.map((r, i) => <OrganizationSearchResultCard key={i} result={r} />)
      )}
    </HandolCard>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: metrics.pageGutter, paddingTop: 38, paddingBottom: spacing.xl },
});
