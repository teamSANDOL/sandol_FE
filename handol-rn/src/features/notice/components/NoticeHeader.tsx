import { StyleSheet, View } from 'react-native';
import { HandolChip, HandolIconButton, HandolSearchField, HText, colors, radius, spacing, touchPadFor } from '@/design-system';
import { NOTICE_FILTERS, type NoticeFilter } from '../model';
import { BookmarkBorderIcon, ChevronDownIcon, CloseIcon, TuneIcon } from './NoticeIcons';

const CHIP_GAP = 7;
const CHIPS_PER_ROW = 4;
/** 분류 칩 81x32 (Figma 2:6074~6076) */
const CHIP_HEIGHT = 32;
/** 아이콘 글리프가 Figma 20 이 되도록 24 상자 안 그림을 키운다 (2:6061) */
const TUNE_ICON = 26;
/** 오른쪽 아이콘 칸 20 (2:6061 x303, 폭 346 → 끝 여백 23 = 테두리 1 + 22) */
const TAIL_SIZE = 20;
const TAIL_END = 22;

/** 검색창 (Figma Frame 2147234866): 돋보기 · 힌트 · 오른쪽 필터 아이콘. 입력이 있으면 지우기 버튼. */
export function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <HandolSearchField
      value={value}
      onChange={onChange}
      placeholder="어떤 공지를 찾고 있나요?"
      accessibilityLabel="공지 검색"
      trailing={
        <View style={styles.searchTail}>
          {value === '' ? (
            <TuneIcon size={TUNE_ICON} color={colors.muted} />
          ) : (
            <HandolIconButton label="검색어 지우기" onPress={() => onChange('')} size={TAIL_SIZE} icon={<CloseIcon size={TAIL_SIZE} color={colors.muted} />} />
          )}
        </View>
      }
    />
  );
}

function FilterChip({ label, isSelected, isSaved, onPress }: { label: string; isSelected: boolean; isSaved: boolean; onPress: () => void }) {
  return (
    <HandolChip
      isSelected={isSelected}
      onPress={onPress}
      height={CHIP_HEIGHT}
      width="flex"
      borderRadius={radius.md}
      accessibilityLabel={label}
      contentStyle={styles.chip}
    >
      {/* 시안의 '저장한 공지' 칸은 글자 없이 북마크 아이콘만 있다 (Figma 2:6091) */}
      {isSaved ? (
        <BookmarkBorderIcon size={14} color={isSelected ? colors.background : colors.text} />
      ) : (
        <HText variant="caption" weight={isSelected ? 'bold' : undefined} tone={isSelected ? 'onPrimary' : undefined} numberOfLines={1} adjustsFontSizeToFit>
          {label}
        </HText>
      )}
    </HandolChip>
  );
}

/**
 * 분류 칩 줄 (Figma Frame 2147235232): 한 줄 4개, 칸 사이 7 · 줄 사이 8.
 * 칩마다 위아래 터치 여백(6)이 붙으므로 줄마다 그만큼 당겨 보이는 간격을 시안대로 둔다.
 */
export function FilterChips({ selected, onSelect }: { selected: NoticeFilter; onSelect: (f: NoticeFilter) => void }) {
  const rows: Array<typeof NOTICE_FILTERS[number][]> = [];
  for (let i = 0; i < NOTICE_FILTERS.length; i += CHIPS_PER_ROW) rows.push(NOTICE_FILTERS.slice(i, i + CHIPS_PER_ROW));
  return (
    <View style={{ gap: spacing.sm }}>
      {rows.map((row) => (
        <View key={row[0].key} style={styles.chipRow}>
          {row.map((f) => (
            <FilterChip key={f.key} label={f.label} isSelected={f.key === selected} isSaved={f.key === 'saved'} onPress={() => onSelect(f.key)} />
          ))}
        </View>
      ))}
    </View>
  );
}

/** '최신 공지  총 N건' 과 오른쪽 '최신순' 표시 (Figma Frame 2147235230). API 가 최신순만 줘서 누를 수 없다. */
export function SummaryRow({ total }: { total: number }) {
  return (
    <View style={styles.summary}>
      <View style={styles.summaryTitle}>
        <HText variant="headline" weight="bold">
          최신 공지
        </HText>
        <HText variant="caption" tone="muted">
          {`총 ${total}건`}
        </HText>
      </View>
      <View style={styles.sort}>
        <HText variant="caption">최신순</HText>
        <ChevronDownIcon />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  searchTail: { width: TAIL_SIZE, height: TAIL_SIZE, marginRight: TAIL_END, alignItems: 'center', justifyContent: 'center' },
  chipRow: { flexDirection: 'row', gap: CHIP_GAP, marginVertical: -touchPadFor(CHIP_HEIGHT) },
  chip: { flexDirection: 'row', gap: spacing.xs, paddingHorizontal: 10, paddingVertical: spacing.xs },
  // Figma 2:6093: 줄 높이 42, 제목 왼쪽 안쪽 6, 정렬 칸 81x32 은 내용 오른쪽 끝보다 6 더 나간다
  summary: { flexDirection: 'row', alignItems: 'center', minHeight: 42, marginRight: -6, marginBottom: spacing.sm },
  summaryTitle: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.sm, alignItems: 'center', paddingLeft: 6 },
  sort: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 32, paddingHorizontal: 10, backgroundColor: colors.background, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
});
