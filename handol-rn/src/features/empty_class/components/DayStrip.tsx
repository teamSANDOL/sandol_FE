import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { HandolChip, HText, colors, radius } from '@/design-system';
import { dayChips, shortWeekday, type DayChip } from '../query';
import { emptyClassTheme } from '../theme';

/** 오늘 칸을 고를 수 있는지 다시 확인하는 간격. 화면을 켜 둔 채 21:40 이 지나도 오늘 칸이 꺼진다 */
const CLOCK_CHECK_MS = 30_000;
/** 칸 높이: 위아래 6 + 두 줄(16 · 16) + 테두리 = 44 */
const DAY_CHIP_HEIGHT = 44;
/** 칸 안 위아래 여백 6 에서 칩 테두리 1 을 뺀 값 */
const DAY_CHIP_PAD_Y = 5;

/** 오늘부터 일주일 날짜 칸. 마지막 교시 시작(21:40)이 지나면 오늘은 고를 수 없다. */
export function DayStrip({ selected, onSelect }: { selected: number; onSelect: (daysAhead: number) => void }) {
  // Flutter 처럼 그릴 때마다 시계를 읽고, 켜 둔 동안에도 주기적으로 다시 그린다.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), CLOCK_CHECK_MS);
    return () => clearInterval(id);
  }, []);
  const chips = dayChips();
  return (
    <View style={styles.row}>
      {chips.map((c) => (
        <Chip key={c.daysAhead} chip={c} on={c.daysAhead === selected} onSelect={onSelect} />
      ))}
    </View>
  );
}

/** 회색 칸 (테두리도 같은 색) */
const UNSELECTED = { background: emptyClassTheme.trackSoft, border: emptyClassTheme.trackSoft, text: colors.text };

function Chip({ chip, on, onSelect }: { chip: DayChip; on: boolean; onSelect: (d: number) => void }) {
  const color = on ? colors.white : !chip.enabled ? colors.inactive : chip.weekday === 7 ? colors.red : colors.text;
  return (
    <HandolChip
      isSelected={on}
      onPress={() => {
        if (!on) onSelect(chip.daysAhead);
      }}
      height={DAY_CHIP_HEIGHT}
      width="flex"
      borderRadius={radius.md}
      unselectedColors={UNSELECTED}
      disabled={!chip.enabled}
      accessibilityLabel={`${chip.month}월 ${chip.date}일 ${shortWeekday(chip.weekday)}요일`}
      contentStyle={styles.chip}
    >
        <HText variant="caption" style={{ color, fontSize: 11 }}>
          {chip.top}
        </HText>
        <HText variant="caption" weight="bold" style={{ color }}>
          {chip.date}
        </HText>
    </HandolChip>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4 },
  chip: { paddingVertical: DAY_CHIP_PAD_Y },
});
