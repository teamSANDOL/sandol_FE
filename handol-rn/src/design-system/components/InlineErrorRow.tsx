import { StyleSheet, View } from 'react-native';
import { spacing } from '../tokens';
import { touchHitSlopY } from '../touch';
import { tones, typography } from '../typography';
import { HText } from './HText';
import { HandolTextButton } from './HandolTextButton';

/** '다시 시도' 좌우 12 · 위아래 8 (기존 홈 학식 · 빈 강의실 오류 줄 그대로) */
const RETRY_PAD_X = 12;
const RETRY_HEIGHT = (typography.caption.lineHeight ?? 0) + spacing.sm * 2;
/** 보이는 줄 높이는 그대로 두고 누르는 칸만 44 로 넓힌다 */
const RETRY_HIT_SLOP = touchHitSlopY(RETRY_HEIGHT);

/** 카드 안 한 줄 오류 + '다시 시도' (홈 학식 · 빈 강의실) */
export function InlineErrorRow({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.row}>
      <HText variant="caption" tone="muted" keepAll style={styles.message}>
        {message}
      </HText>
      <HandolTextButton
        label="다시 시도"
        onPress={onRetry}
        color={tones.accent}
        weight={null}
        trailing={null}
        minHeight={RETRY_HEIGHT}
        hitSlop={RETRY_HIT_SLOP}
        style={styles.retry}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  message: { flex: 1 },
  retry: { paddingHorizontal: RETRY_PAD_X },
});
