import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTopBar, GradientScrollView, HandolCard, HPressable, HText, colors, metrics, radius, spacing, typography } from '@/design-system';
import { useGoBack } from '@/core/hooks/useGoBack';
import { WithdrawActions } from '../components/WithdrawActions';

export const WITHDRAW_REASONS = [
  '앱 사용이 불편해요',
  '타 앱이 더 편해요(ex. tukorea portal)',
  '쓰지 않는 앱이에요',
  '재가입할 거예요',
  '기타',
] as const;

/**
 * 회원탈퇴 1단계: 이유 선택 (Figma 2196:800).
 * 이유를 고르면 그 아래 자유 의견 칸이 펼쳐진다. 이유를 받는 API가 아직 없어 선택 내용은 저장하지 않는다.
 */
export default function WithdrawReasonScreen() {
  const [selected, setSelected] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const insets = useSafeAreaInsets();
  // '계속 사용하기' 도 뒤로와 같은 규칙: 쌓인 화면이 없으면 마이페이지로
  const goBack = useGoBack('/user');

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppTopBar title="회원탈퇴" titleNode={<HText variant="title">회원탈퇴</HText>} backFallback="/user" showUser={false} />
      <GradientScrollView
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: metrics.pageGutter, paddingTop: 29, paddingBottom: spacing.xl + insets.bottom }}
      >
        <View style={{ paddingLeft: 11 }}>
          <HText variant="headline" keepAll>
            탈퇴하는 이유를 알려주세요
          </HText>
        </View>
        {/* 제목 아래 27 - 첫 줄 터치 여백 12 (2:6269 → 2:6270) */}
        <View style={{ height: 15 }} />
        {WITHDRAW_REASONS.map((label, i) => (
          <ReasonOption key={label} label={label} selected={selected === i} onPress={() => setSelected(i)}>
            {selected === i && <CommentField value={comment} onChange={setComment} />}
          </ReasonOption>
        ))}
        <View style={{ height: 11 }} />
        <WithdrawActions
          confirmLabel="다음 단계로"
          onContinue={goBack}
          onConfirm={selected === null ? undefined : () => router.push('/user/withdraw/confirm', { dangerouslySingular: true })}
        />
      </GradientScrollView>
    </View>
  );
}

/** 라디오 한 줄. 선택되면 테두리와 점이 primary, 글씨가 굵어진다. */
function ReasonOption({ label, selected, onPress, children }: { label: string; selected: boolean; onPress: () => void; children?: React.ReactNode }) {
  return (
    <View>
      <View style={styles.clip}>
        <HPressable accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={onPress} style={styles.option}>
          <View style={[styles.radio, { borderColor: selected ? colors.primary : colors.border }]}>
            {selected && <View style={styles.dot} />}
          </View>
          <View style={{ flex: 1 }}>
            <HText variant="body" weight={selected ? 'bold' : undefined} tone={selected ? undefined : 'muted'} keepAll>
              {label}
            </HText>
          </View>
        </HPressable>
      </View>
      {/* 라디오 줄과 의견 칸 사이 8(2:6276), 다음 줄까지 24: 터치 여백 12가 양쪽에 있다 */}
      {children ? <View style={{ marginTop: -4, paddingBottom: 12 }}>{children}</View> : null}
    </View>
  );
}

/** 자유 의견 (2196:1131) */
function CommentField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <HandolCard contentStyle={{ paddingLeft: 44, paddingRight: metrics.cardInset, paddingVertical: 17 }}>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline
        textAlignVertical="top"
        style={styles.comment}
        placeholder="더 나은 한돌이가 될 수 있도록 의견을 들려주세요."
        placeholderTextColor={colors.muted}
        accessibilityLabel="탈퇴 의견"
      />
    </HandolCard>
  );
}

const styles = StyleSheet.create({
  clip: { borderRadius: radius.md, overflow: 'hidden' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  comment: {
    padding: 0,
    minHeight: 81,
    maxHeight: 140,
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    color: colors.text,
  },
});
