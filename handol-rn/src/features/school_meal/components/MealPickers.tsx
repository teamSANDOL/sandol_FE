import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { HandolChip, HText, radius, spacing, touchPadFor } from '@/design-system';
import { MEAL_LABEL, MEAL_TABS, type MealType, type WeekDay } from '../model';

/** 요일 칸 사이 6, 끼니 칸 사이 25 (Figma 2:6525 / 2:6540~6544) */
const DATE_GAP = 6;
const MEAL_GAP = 25;
/** 날짜 칸 44x50 (2:6526) · 끼니 칸 98x39 (2:6540), 모서리 12 */
const DATE_HEIGHT = 50;
const MEAL_HEIGHT = 39;
/** 시안 칸 안쪽 여백 (좌우 1 · 위아래 4) */
const PILL_CONTENT = { flex: 1, paddingHorizontal: 1, paddingVertical: spacing.xs } as const;

/** 학식 날짜 · 끼니 칸. 줄을 같은 몫으로 나눠 갖는다 (_Pill) */
function Pill({ selected, onPress, height, children }: { selected: boolean; onPress: () => void; height: number; children: ReactNode }) {
  return (
    <HandolChip isSelected={selected} onPress={onPress} height={height} width="flex" borderRadius={radius.md} contentStyle={PILL_CONTENT}>
      {children}
    </HandolChip>
  );
}

export function DateStrip({ days, selected, onSelect }: { days: WeekDay[]; selected: string; onSelect: (iso: string) => void }) {
  return (
    <View style={[styles.row, { gap: DATE_GAP }]}>
      {days.map((d) => {
        const isSelected = d.iso === selected;
        return (
          <Pill key={d.iso} selected={isSelected} onPress={() => onSelect(d.iso)} height={DATE_HEIGHT}>
            {/* 두 줄 모두 한 줄로 두고, 칸이 좁으면 글자를 줄여 맞춘다(Flutter FittedBox) */}
            {[d.weekday, `${d.month}/${d.day}`].map((line) => (
              <HText
                key={line}
                variant="caption"
                weight={isSelected ? 'bold' : undefined}
                tone={isSelected ? 'onPrimary' : 'secondary'}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={styles.dateLine}
              >
                {line}
              </HText>
            ))}
          </Pill>
        );
      })}
    </View>
  );
}

/** 끼니 탭. 오늘이면 지금 끼니 탭에 '• NOW' 를 붙인다. */
export function MealTabs({
  selected,
  nowType,
  onSelect,
}: {
  selected: MealType;
  nowType: MealType | null;
  onSelect: (t: MealType) => void;
}) {
  // 칸마다 위아래 터치 여백(2.5)이 붙으므로 줄을 그만큼 당겨 보이는 간격을 시안대로 둔다
  return (
    <View style={[styles.row, styles.mealRow]}>
      {MEAL_TABS.map((type) => (
        <Pill key={type} selected={type === selected} onPress={() => onSelect(type)} height={MEAL_HEIGHT}>
          <HText variant="caption" weight="bold" tone={type === selected ? 'onPrimary' : undefined} numberOfLines={1} style={styles.center}>
            {type === nowType ? `${MEAL_LABEL[type]} • NOW` : MEAL_LABEL[type]}
          </HText>
        </Pill>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  mealRow: { gap: MEAL_GAP, marginVertical: -touchPadFor(MEAL_HEIGHT) },
  center: { textAlign: 'center' },
  /** 요일·날짜 두 줄 모두 14/20 (Figma 2:6527) */
  dateLine: { textAlign: 'center', lineHeight: 20 },
});
