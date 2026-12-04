import { StyleSheet, View } from 'react-native';
import { MaterialIcon } from './MaterialIcon';
import { legacyColors, radius, spacing } from '../tokens';
import { HText } from './HText';
import { HPressable } from './Pressable';
import { HandolTextButton } from './HandolTextButton';
import { colors } from '../tokens';
import { tones } from '../typography';

/** 다시 시도 아래 글자 버튼 하나 (약관 화면의 '웹에서 보기') */
export type ErrorRetrySecondary = { label: string; onPress: () => void; accessibilityRole?: 'button' | 'link' };

type Props = {
  title: string;
  subtitle?: string;
  onRetry: () => void;
  secondary?: ErrorRetrySecondary;
};

/**
 * 버튼 높이(10+16+10=36)는 시안대로 두고 누르는 영역만 44 로 넓힌다.
 * 감싼 View 가 overflow hidden 이라 바깥 터치를 잘라내므로 그 View 에도 같은 hitSlop 을 준다.
 */
const BTN_HIT_SLOP = { top: 4, bottom: 4 };

function WifiOff() {
  return <MaterialIcon name="wifiOff" size={40} color={legacyColors.textMuted} />;
}

/** 목록 · 트리를 못 불러왔을 때 공통 오류 화면 (ErrorRetryView) */
export function ErrorRetryView({ title, subtitle = '네트워크 상태를 확인한 뒤 다시 시도해 주세요', onRetry, secondary }: Props) {
  return (
    <View style={styles.wrap}>
      <WifiOff />
      <View style={{ height: 12 }} />
      <HText legacy="subtitle" weight="semibold" keepAll style={styles.center}>
        {title}
      </HText>
      <View style={{ height: spacing.xs }} />
      <HText legacy="caption04" keepAll style={[styles.center, { color: legacyColors.textSecondary, fontSize: 13 }]}>
        {subtitle}
      </HText>
      <View style={{ height: spacing.md }} />
      <View style={styles.btnClip} hitSlop={BTN_HIT_SLOP}>
        <HPressable accessibilityRole="button" onPress={onRetry} style={styles.btn} hitSlop={BTN_HIT_SLOP} rippleColor="rgba(255,255,255,0.2)">
          <HText variant="caption" weight="semibold" tone="onPrimary">
            다시 시도
          </HText>
        </HPressable>
      </View>
      {secondary ? (
        <HandolTextButton
          label={secondary.label}
          onPress={secondary.onPress}
          color={tones.muted}
          weight={null}
          trailing={null}
          accessibilityRole={secondary.accessibilityRole}
          style={styles.secondary}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  center: { textAlign: 'center' },
  btnClip: { borderRadius: radius.md, overflow: 'hidden' },
  secondary: { paddingHorizontal: spacing.md },
  btn: { backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 10 },
});
