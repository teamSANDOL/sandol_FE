import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, type Href } from 'expo-router';
import { useGoBack } from '@/core/hooks/useGoBack';
import { useHardwareBack } from '@/core/hooks/useHardwareBack';
import { colors, metrics } from '../tokens';
import { HText } from './HText';
import { HandolIconButton } from './HandolIconButton';
import { Icon } from './Icon';

type Props = {
  title: string;
  /** 제목 자리에 텍스트 대신 그릴 요소 (홈의 로고) */
  titleNode?: ReactNode;
  /** 뒤로 아이콘 끝 → 제목 간격. 없으면 버튼 둘레 여백(10) 그대로 (조직도는 Figma 21) */
  titleGap?: number;
  /** 없으면 기본 뒤로(쌓인 화면이 있으면 닫고 없으면 backFallback 으로). null 이면 뒤로가기 버튼을 그리지 않는다 */
  onBack?: (() => void) | null;
  /** 기본 뒤로에서 쌓인 화면이 없을 때 갈 곳. 기본 홈 */
  backFallback?: Href;
  /** 유저 아이콘 탭 동작. 없으면 /user 로 이동 */
  onUser?: () => void;
  showUser?: boolean;
  /** 유저 아이콘 자리에 두는 다른 액션 (마이페이지 로그아웃 등) */
  trailing?: ReactNode;
  /** 바 아래에 덧붙일 요소 (공지 탭의 탭바) */
  bottom?: ReactNode;
  backgroundColor?: string;
  /** 바 좌우 바깥 여백. 기본은 뒤로 아이콘이 본문 좌우 여백 선에 오는 값 */
  horizontalPadding?: number;
  /** 상태바 높이만큼 위 여백을 둘지. 셸 밖 화면도 기본 true */
  withSafeArea?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** 버튼(44) 안 아이콘(24) 둘레 여백. 바를 이만큼 당겨야 아이콘이 본문 좌우 여백 선에 온다 */
const BAR_ICON_INSET = (metrics.minTouch - metrics.iconSize) / 2;
export const TOP_BAR_PADDING = metrics.pageGutter - BAR_ICON_INSET;
/** 뒤로 버튼이 없을 때 제목 앞 여백 */
const NO_BACK_GAP = 12;

/** 상단 바 전용 아이콘 버튼. 터치 영역 44x44 (HandolIconButton 별칭) */
export function BarIconButton({ children, label, onPress }: { children: ReactNode; label: string; onPress: () => void }) {
  return <HandolIconButton icon={children} label={label} onPress={onPress} size={metrics.minTouch} />;
}

/** 앱 전체 공통 상단 바 (AppTopBar). 높이 56 */
export function AppTopBar({
  title,
  titleNode,
  titleGap,
  onBack,
  backFallback,
  onUser,
  showUser = true,
  trailing,
  bottom,
  backgroundColor = colors.background,
  horizontalPadding = TOP_BAR_PADDING,
  withSafeArea = true,
  style,
}: Props) {
  const insets = useSafeAreaInsets();
  const defaultBack = useGoBack(backFallback);
  const handleBack = onBack === null ? null : onBack ?? defaultBack;
  // 시스템 뒤로도 기본 뒤로와 같은 규칙(쌓인 화면이 없으면 backFallback). 직접 준 onBack 화면은 탭 셸 처리에 맡긴다.
  // 화면 포커스 때 등록되므로 탭 셸보다 먼저, 그 뒤에 열린 시트보다는 나중에 불린다.
  useHardwareBack(() => {
    defaultBack();
    return true;
  }, onBack === undefined);
  return (
    <View style={[{ backgroundColor, paddingTop: withSafeArea ? insets.top : 0 }, style]}>
      <View style={[styles.bar, { paddingHorizontal: horizontalPadding }]}>
        {handleBack ? (
          <BarIconButton label="뒤로" onPress={handleBack}>
            <Icon name="backArrow" />
          </BarIconButton>
        ) : (
          <View style={{ width: NO_BACK_GAP }} />
        )}
        <View style={[styles.title, handleBack && titleGap !== undefined ? { marginLeft: titleGap - BAR_ICON_INSET } : null]}>
          {titleNode ?? (
            <HText legacy="title02" numberOfLines={1}>
              {title}
            </HText>
          )}
        </View>
        {showUser && (
          <BarIconButton label="내 정보" onPress={onUser ?? (() => router.push('/user'))}>
            <Icon name="user" />
          </BarIconButton>
        )}
        {trailing}
      </View>
      {bottom}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: metrics.topBarHeight, flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, alignItems: 'flex-start', justifyContent: 'center' },
});
