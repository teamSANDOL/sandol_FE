import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../tokens';
import { touchPadFor } from '../touch';
import { HText } from './HText';
import { HPressable, pressedDim } from './Pressable';

/** 선택 안 된 칩 색 */
export type HandolChipColors = { background: string; border: string; text: string };

/** outline: 흰 바탕 · 회색 테두리 (홈 2153:231) */
export const CHIP_OUTLINE: HandolChipColors = { background: colors.background, border: colors.border, text: colors.textSecondary };

type Props = {
  isSelected: boolean;
  onPress: () => void;
  /** 보이는 칩 높이. 44 보다 낮으면 위아래 터치 여백을 더해 누르는 칸을 44 로 만든다 (그 여백도 레이아웃에 든다) */
  height: number;
  /** 최소 폭. 'flex' 면 줄을 같은 몫으로 나눠 갖는다 */
  width: number | 'flex';
  borderRadius: number;
  /** 글자만 있는 칩. children 을 주면 그쪽을 그린다 */
  label?: string;
  children?: ReactNode;
  unselectedColors?: HandolChipColors;
  disabled?: boolean;
  accessibilityLabel?: string;
  /** 칩 안쪽 여백 · 배치 */
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * 선택 칩 (HandolChip). 선택되면 primary 바탕. 높이 · 폭 · 모서리는 화면마다 Figma 값이 달라 호출부가 정한다.
 * 터치 여백까지 물결이 번지지 않게 물결 대신 눌린 동안 칩만 옅게 한다.
 */
export function HandolChip({
  isSelected,
  onPress,
  height,
  width,
  borderRadius,
  label,
  children,
  unselectedColors = CHIP_OUTLINE,
  disabled = false,
  accessibilityLabel,
  contentStyle,
}: Props) {
  const tint = isSelected
    ? { backgroundColor: colors.primary, borderColor: colors.primary }
    : { backgroundColor: unselectedColors.background, borderColor: unselectedColors.border };
  return (
    <HPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: isSelected, disabled }}
      disabled={disabled}
      onPress={onPress}
      rippleColor={colors.transparent}
      style={[{ paddingVertical: touchPadFor(height) }, width === 'flex' ? styles.flex : { minWidth: width }]}
    >
      {({ pressed }) => (
        <View style={[styles.chip, { minHeight: height, borderRadius }, tint, contentStyle, pressedDim(pressed)]}>
          {children ?? (
            // 한 줄 고정. 여러 줄 텍스트는 음절마다 줄바꿈 지점을 넣어, 자간 때문에 폭이 한 끗 모자라면 끝 글자가 다음 줄로 넘어가 칩 높이에 잘린다
            <HText variant="caption" numberOfLines={1} weight={isSelected ? 'bold' : undefined} style={{ color: isSelected ? colors.background : unselectedColors.text }}>
              {label}
            </HText>
          )}
        </View>
      )}
    </HPressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chip: { borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
