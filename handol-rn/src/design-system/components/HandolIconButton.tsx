import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { metrics } from '../tokens';
import { touchHitSlop } from '../touch';
import { HPressable } from './Pressable';

type Props = {
  icon: ReactNode;
  /** 접근성 라벨 (Flutter tooltip) */
  label: string;
  onPress?: () => void;
  background?: string;
  /** 정사각 크기. 없으면 아이콘 크기를 따른다 */
  size?: number;
  /** 사각 크기 (지도 시트 뒤로 32x22). 주면 size 보다 우선한다 */
  width?: number;
  height?: number;
  /** 작은 아이콘의 borderless 물결 반지름. 기본은 누르는 칸(44)의 반 */
  rippleRadius?: number;
  /** 아이콘 칸 정렬 등 덧붙일 스타일 */
  style?: StyleProp<ViewStyle>;
};

const DEFAULT_RIPPLE_RADIUS = metrics.minTouch / 2;

/**
 * 아이콘 버튼 (HandolIconButton). 보이는 크기는 호출부 값 그대로 둔다.
 * 44 보다 작으면 hitSlop 으로 누르는 칸만 44 로 넓히고, 물결은 rippleRadius 안에서만 번진다.
 * 44 이상이면 원으로 잘라 그 안에 물결을 둔다. 시안 SVG 에 원 배경이 있으면 background 를 비운다.
 */
export function HandolIconButton({
  icon,
  label,
  onPress,
  background = 'transparent',
  size,
  width = size,
  height = size,
  rippleRadius = DEFAULT_RIPPLE_RADIUS,
  style,
}: Props) {
  const box = [styles.box, { width, height }];
  const isSmall = width !== undefined && height !== undefined && Math.min(width, height) < metrics.minTouch;
  if (isSmall) {
    return (
      <HPressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={!onPress}
        onPress={onPress}
        hitSlop={touchHitSlop(width, height)}
        borderless
        rippleRadius={rippleRadius}
        style={[box, { backgroundColor: background }, style]}
      >
        {icon}
      </HPressable>
    );
  }
  return (
    <View style={[styles.clip, { backgroundColor: background }]}>
      <HPressable accessibilityRole="button" accessibilityLabel={label} disabled={!onPress} onPress={onPress} style={[box, style]}>
        {icon}
      </HPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { borderRadius: 999, overflow: 'hidden' },
  box: { alignItems: 'center', justifyContent: 'center' },
});
