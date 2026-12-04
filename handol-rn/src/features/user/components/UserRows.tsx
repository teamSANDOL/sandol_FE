import type { ReactNode } from 'react';
import { StyleSheet, View, type AccessibilityRole, type AccessibilityState } from 'react-native';
import { Chevron, HandolCard, HandolIconLabel, HandolSwitch, HPressable, HText, Icon, metrics, radius, spacing, type IconName } from '@/design-system';

/**
 * 섹션 (라벨 + 카드). 시안 카드는 줄 높이 24(토글은 32) + 줄 간격 28 이고 위아래 18(2:6170).
 * 줄마다 위아래 14 터치 여백을 두므로 카드 안쪽 여백은 4(18 - 14)다. 토글 카드는 시안이 29 / 35 (2:6115).
 */
export function Section({ label, children, paddingTop = 4, paddingBottom = 4 }: { label: string; children: ReactNode; paddingTop?: number; paddingBottom?: number }) {
  return (
    <View style={{ gap: spacing.sm }}>
      <HText variant="caption">{label}</HText>
      <HandolCard contentStyle={{ paddingHorizontal: metrics.cardInset, paddingTop, paddingBottom }}>{children}</HandolCard>
    </View>
  );
}

/** 아이콘 + 라벨 줄. 시안의 줄 간격 28을 위아래 터치 여백 14로 나눠 갖는다. */
function Row({
  icon,
  label,
  danger,
  trailing,
  onPress,
  accessibilityRole = 'button',
  accessibilityState,
}: {
  icon: IconName;
  label: string;
  danger?: boolean;
  trailing: ReactNode;
  onPress?: () => void;
  /** 줄 전체의 역할. 토글 줄은 switch */
  accessibilityRole?: AccessibilityRole;
  accessibilityState?: AccessibilityState;
}) {
  return (
    <View style={styles.clip}>
      <HPressable accessibilityRole={accessibilityRole} accessibilityState={accessibilityState} onPress={onPress} disabled={!onPress} style={styles.row}>
        <View style={{ flex: 1 }}>
          <HandolIconLabel
            icon={
              <View style={styles.icon}>
                <Icon name={icon} />
              </View>
            }
            label={label}
            variant="headline"
            tone={danger ? 'danger' : undefined}
          />
        </View>
        {trailing}
      </HPressable>
    </View>
  );
}

export function ToggleRow({ icon, label, value, onChange }: { icon: IconName; label: string; value: boolean; onChange: (v: boolean) => void }) {
  // 줄 전체가 스위치 하나로 읽히게 role · checked 는 줄이 맡고, 스위치 그림은 접근성에서 숨긴다
  return (
    <Row
      icon={icon}
      label={label}
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      trailing={<HandolSwitch value={value} />}
    />
  );
}

export function LinkRow({ icon, label, danger, trailingText, chevronColor, onPress }: { icon: IconName; label: string; danger?: boolean; trailingText?: string; chevronColor?: string; onPress?: () => void }) {
  return (
    <Row
      icon={icon}
      label={label}
      danger={danger}
      onPress={onPress}
      trailing={
        trailingText !== undefined ? (
          <HText variant="caption" tone="muted">
            {trailingText}
          </HText>
        ) : (
          <Chevron muted color={chevronColor} />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  clip: { borderRadius: radius.md, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  icon: { width: 26, height: 24, alignItems: 'center', justifyContent: 'center' },
});
