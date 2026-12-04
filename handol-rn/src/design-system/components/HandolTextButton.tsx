import type { ReactNode } from 'react';
import { StyleSheet, View, type AccessibilityRole, type Insets, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { metrics, radius } from '../tokens';
import type { FontWeightToken, TypographyVariant } from '../typography';
import { HText } from './HText';
import { HPressable } from './Pressable';

type Props = {
  label: string;
  onPress?: () => void;
  /** 글자 색. 화면마다 달라 호출부가 정한다 (tones.accent 등) */
  color: string;
  /** 굵기. null 이면 글자 단계 기본 굵기 */
  weight: FontWeightToken | null;
  /** 글자 뒤에 붙는 아이콘 (셰브런 · X). 없으면 null */
  trailing: ReactNode;
  variant?: TypographyVariant;
  accessibilityRole?: AccessibilityRole;
  /** 누르는 칸 최소 높이. 기본 44 */
  minHeight?: number;
  /** 누르는 칸 스타일 (좌우 여백 · 글자와 아이콘 사이) */
  style?: StyleProp<ViewStyle>;
  /** 물결을 자르는 바깥 틀 스타일 (폭 제한 · alignSelf) */
  clipStyle?: StyleProp<ViewStyle>;
  textStyle?: TextStyle;
  /**
   * 보이는 줄 높이를 지켜야 해 minHeight 를 낮춘 버튼의 누르는 칸 넓히기 (지도 '전체보기' · 다시 시도).
   * 주면 바깥 틀이 터치를 자르지 않게 클립을 풀고, 물결은 버튼 사각 안에만 그린다.
   */
  hitSlop?: Insets;
};

/** 글자만 있는 버튼 (HandolTextButton). 최소 터치 높이 · 물결 자르기 · 접근성 역할만 공유한다. */
export function HandolTextButton({
  label,
  onPress,
  color,
  weight,
  trailing,
  variant = 'caption',
  accessibilityRole = 'button',
  minHeight = metrics.minTouch,
  style,
  clipStyle,
  textStyle,
  hitSlop,
}: Props) {
  return (
    <View style={[hitSlop ? null : styles.clip, clipStyle]}>
      <HPressable accessibilityRole={accessibilityRole} disabled={!onPress} onPress={onPress} hitSlop={hitSlop} style={[styles.base, { minHeight }, style]}>
        <HText variant={variant} weight={weight ?? undefined} style={[styles.text, { color }, textStyle]}>
          {label}
        </HText>
        {trailing}
      </HPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { borderRadius: radius.md, overflow: 'hidden' },
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  text: { flexShrink: 1 },
});
