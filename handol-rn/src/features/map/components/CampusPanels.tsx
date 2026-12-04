import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Chevron, HandolIconButton, HandolTextButton, HText, colors, metrics, radius, spacing, tones, touchHitSlopY, typography } from '@/design-system';
import { showComingSoon } from '@/design-system';
import { MaterialIcon } from '@/features/empty_class/components/MaterialIcon';
import type { EmptyClass } from '@/features/empty_class/model';
import { facilities, type FacilityKey } from '../facilities';
import { MapColors } from '../theme';
import { FacilityTile, MapButton, MapSectionTitle, TileRow } from './MapCommon';
import { SheetScrollView } from './SheetScrollView';

// 교내 시설(식당 · 카페 · 편의점 등)은 위치·운영 정보 API가 아직 없어
// 빈 강의실 외 시설은 누르면 '준비중' 안내만 띄운다.

function Tile({ k, onPress, enabled = true, size }: { k: FacilityKey; onPress?: () => void; enabled?: boolean; size?: number }) {
  const f = facilities[k];
  const icon = 'icon' in f ? { asset: f.icon, material: f.material } : { material: f.material };
  return <FacilityTile label={f.label} icon={icon} size={size} enabled={enabled} onPress={onPress ?? showComingSoon} />;
}

const tiles = (keys: readonly FacilityKey[], enabled = true, size?: number) => keys.map((k) => <Tile key={k} k={k} enabled={enabled} size={size} />);
/** 시안은 한 줄 5개(타일 47). 빈 강의실을 더한 6개 줄은 360dp 에서 붙지 않게 줄인다 */
const HOME_TILE = 40;
/** 닫기 X 는 24x24 (Figma 2:5956), 누를 영역은 HandolIconButton 이 44 로 넓힌다 */
const CLOSE_SIZE = 24;
/** '전체보기' 는 글자 한 줄 높이라 위아래만 넓힌다 */
const SHOW_ALL_HIT_SLOP = touchHitSlopY(typography.caption.lineHeight ?? 0);
/** '선택한 곳 다시 누르기' 줄 높이는 X 아이콘(24) */
const DESELECT_HIT_SLOP = touchHitSlopY(metrics.iconSize);

/** 시트 본문 여백. 패널마다 위 · 아래 여백이 다르다 (campus_panels.dart ListView padding) */
function SheetScroll({ children, top = 8.5, bottom = spacing.lg }: { children: React.ReactNode; top?: number; bottom?: number }) {
  return (
    <SheetScrollView
      nestedScrollEnabled
      contentContainerStyle={[styles.content, { paddingTop: top, paddingBottom: bottom }]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </SheetScrollView>
  );
}

/** 맵 첫 화면 시트: '지금 많이 찾는 시설' + 전체보기 (2451:1122). 빈 강의실을 첫 바로가기로 둔다. */
export function CampusHomePanel({ onEmptyClass, onShowAll }: { onEmptyClass: () => void; onShowAll: () => void }) {
  return (
    <SheetScroll>
      <View style={styles.titleRow}>
        <HText variant="headline" weight="bold" style={{ flex: 1 }}>
          지금 많이 찾는 시설
        </HText>
        {/* 제목 줄 높이(Figma 2:5003)를 지키려 최소 높이 대신 hitSlop 으로 누르는 칸을 44 로 넓힌다 */}
        <HandolTextButton
          label="전체보기"
          onPress={onShowAll}
          color={tones.muted}
          weight={null}
          trailing={<Chevron muted />}
          minHeight={0}
          hitSlop={SHOW_ALL_HIT_SLOP}
          style={styles.showAll}
        />
      </View>
      <View style={{ height: spacing.md }} />
      <TileRow>
        <Tile k="emptyClass" onPress={onEmptyClass} size={HOME_TILE} />
        {tiles(['restaurant', 'cafe', 'store', 'printer', 'studyRoom'], true, HOME_TILE)}
      </TileRow>
    </SheetScroll>
  );
}

/** '표시할 시설 선택' 시트 (2527:2849 맵- 필터 및 레이어) */
export function FacilityFilterPanel({ onClose, onEmptyClass }: { onClose: () => void; onEmptyClass: () => void }) {
  return (
    <SheetScroll top={7}>
      <View style={styles.titleRow}>
        <HText variant="headline" weight="bold" style={{ flex: 1 }}>
          표시할 시설 선택
        </HText>
        <HandolIconButton label="닫기" onPress={onClose} size={CLOSE_SIZE} icon={<MaterialIcon name="close" size={CLOSE_SIZE} color={colors.text} />} />
      </View>
      <View style={{ height: spacing.lg }} />
      <TileRow>
        <Tile k="all" onPress={onClose} />
        <Tile k="emptyClass" onPress={onEmptyClass} />
        {tiles(['restaurant', 'cafe', 'printer'])}
      </TileRow>
      <View style={{ height: 20 }} />
      <TileRow>{tiles(['studyRoom', 'store', 'vending', 'lounge', 'etc'])}</TileRow>
    </SheetScroll>
  );
}

/** '선택한 곳 다시 누르기' + X (Figma 2905:2467) */
function DeselectButton({ onPress }: { onPress: () => void }) {
  return (
    <HandolTextButton
      label="선택한 곳 다시 누르기"
      onPress={onPress}
      color={tones.muted}
      weight={null}
      trailing={<MaterialIcon name="close" size={metrics.iconSize} color={colors.inactive} />}
      minHeight={0}
      hitSlop={DESELECT_HIT_SLOP}
      clipStyle={styles.deselectClip}
      style={styles.deselect}
      textStyle={styles.deselectText}
    />
  );
}

/** 선택된 탭 하나짜리 탭줄: 글자 + 가는 구분선 위에 얹은 파란 막대 (Figma 2548:20515~20517) */
function InfoTab({ label }: { label: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <HText variant="caption">{label}</HText>
      <View style={{ height: 4 }} />
      <View style={styles.tabLine}>
        <View style={styles.tabDivider} />
        <View style={styles.tabBar} />
      </View>
    </View>
  );
}

interface BuildingProps {
  building: EmptyClass;
  expanded: boolean;
  onDirections: (() => void) | null;
  onDetail: () => void;
  onEmptyClass: () => void;
  /** 건물 선택을 풀고 첫 시트로 */
  onDeselect: () => void;
}

/**
 * 지도에서 고른 건물 시트 (2548:19361), expanded 면 상세보기 (2548:20479). 건물 사진 · 학과 · 즐겨찾기 ·
 * 소개 · 층별 안내는 데이터가 없어 건물 아이콘과 빈 강의실 수로 대신하고 상세에는 준비중 문구를 둔다.
 */
export function BuildingPanel({ building, expanded, onDirections, onDetail, onEmptyClass, onDeselect }: BuildingProps) {
  const directions = <MapButton label="길찾기" icon="nearMe" onPress={onDirections ?? showComingSoon} />;
  return (
    <SheetScroll top={8} bottom={spacing.xl}>
      <View style={styles.header}>
        <View style={styles.photo}>
          {/* Flutter: 100x80 칸에 안쪽 여백 16 을 두고 contain */}
          <Image source={building.icon} contentFit="contain" style={styles.photoImage} />
        </View>
        <View style={styles.headerText}>
          <HText variant="headline" weight="bold">
            {building.className}
          </HText>
          <View style={{ height: spacing.sm }} />
          <HText variant="caption" tone="muted">
            빈 강의실 {building.emptyCount}개
          </HText>
        </View>
        <DeselectButton onPress={onDeselect} />
      </View>
      <View style={{ height: spacing.sm }} />
      {expanded ? (
        <Detail directions={directions} onEmptyClass={onEmptyClass} />
      ) : (
        <Summary directions={directions} onDetail={onDetail} onEmptyClass={onEmptyClass} />
      )}
    </SheetScroll>
  );
}

function Detail({ directions, onEmptyClass }: { directions: React.ReactNode; onEmptyClass: () => void }) {
  return (
    <>
      {directions}
      {/* 길찾기 끝 153 → 탭 글자 199 → 구분선 223 → 주요 시설 259 */}
      <View style={{ height: 46 }} />
      <InfoTab label="시설 정보" />
      <View style={{ height: 32 }} />
      <MapSectionTitle text="주요 시설" />
      <TileRow>
        <Tile k="emptyClass" onPress={onEmptyClass} />
        {tiles(['studyRoom', 'restaurant', 'cafe', 'store'], false)}
      </TileRow>
      <View style={{ height: 20 }} />
      <MapSectionTitle text="편의 시설" />
      {/* 타일 폭 55 + 21 = 시안 간격 29 + 타일 47 (2548:20594) */}
      <View style={{ flexDirection: 'row', gap: 21 }}>{tiles(['printer', 'vending'], false)}</View>
      <View style={{ height: spacing.lg }} />
      <HText variant="caption" tone="muted">
        건물 소개 · 층별 안내는 준비중이에요
      </HText>
    </>
  );
}

function Summary({ directions, onDetail, onEmptyClass }: { directions: React.ReactNode; onDetail: () => void; onEmptyClass: () => void }) {
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 29 }}>
        <View style={{ flex: 1 }}>{directions}</View>
        <View style={{ flex: 1 }}>
          <MapButton label="상세보기" primary={false} onPress={onDetail} />
        </View>
      </View>
      {/* 버튼 아래 153 → 학습 공간 170 (Figma 2:5335, 2:5333) */}
      <View style={{ height: 17 }} />
      <MapSectionTitle text="학습 공간" />
      <View style={{ flexDirection: 'row', gap: 21 }}>
        <Tile k="emptyClass" onPress={onEmptyClass} />
        {tiles(['studyRoom', 'library'])}
      </View>
      <View style={{ height: 19 }} />
      <MapSectionTitle text="생활 편의" />
      <TileRow>{tiles(['cafe', 'restaurant', 'vending', 'store', 'printer'])}</TileRow>
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: metrics.pageGutter },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  showAll: { gap: spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center' },
  // 손잡이 아래 사진까지 4 (Figma 2905:2464 y27)
  photo: { width: 100, height: 80, padding: spacing.md, borderRadius: radius.md, backgroundColor: MapColors.tile },
  photoImage: { flex: 1 },
  // 사진과 글 사이 5 (2905:2464 ~ 2905:2472)
  headerText: { flex: 1, minWidth: 0, marginLeft: 5 },
  deselectClip: { flexShrink: 1, maxWidth: '66%' },
  deselect: { gap: 3 },
  deselectText: { textAlign: 'right' },
  tabLine: { height: 8, width: '100%', alignItems: 'center', justifyContent: 'center' },
  tabDivider: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: MapColors.line },
  tabBar: { width: 50, height: 8, borderRadius: 4, backgroundColor: colors.primary },
});
