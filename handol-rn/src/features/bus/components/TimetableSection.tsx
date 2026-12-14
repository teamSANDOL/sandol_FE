import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Chevron, HPressable, HText, colors, pressedDim, radius, spacing, touchPadFor } from '@/design-system';
import type { ShuttleDayType, ShuttleTimetable } from '../model';
import { dayLabel, footerText, isPastEntry } from '../timetableView';
import { TimetableCard } from './TimetableCard';

/** '지난 시간 보기' 줄 345x28 (Figma 2:4806) */
const TOGGLE_HEIGHT = 28;
const TOGGLE_TOUCH_PAD = touchPadFor(TOGGLE_HEIGHT);
/** 글자 x20 (2:4807) 에서 테두리 1 을 뺀 값 */
const TOGGLE_PAD_LEFT = 19;
/**
 * 셰브런(9x16 을 돌려 16x9 로 보임, 2:4808)의 보이는 오른쪽 끝이 줄 끝에서 13.
 * 돌린 그림은 9 폭 칸 양옆으로 (16 - 9) / 2 씩 넘치므로 칸 기준 여백은 13 + 3.5 - 테두리 1.
 */
const TOGGLE_PAD_RIGHT = 13 + (16 - 9) / 2 - 1;

export type TimetableCardData = { title: string; timetable: ShuttleTimetable | null };

type Props = {
  cards: TimetableCardData[];
  /** 기준 시각 (KST 벽시계). 지난 줄 판정과 마지막 업데이트에 쓴다 */
  now: Date;
  dayType: ShuttleDayType;
  /** 서버가 최신 시간표 검증에 실패해 직전 정상본을 주는 중인지 */
  needsReview: boolean;
  /** 운행 기간 안 시간표가 없어 확인 불가인지 */
  unavailable?: boolean;
};

/**
 * 전체 시간표 구역 (Figma 2683:2828 안 2905:1985 · 2905:1921 · 2905:2249 · 2905:2320).
 * '전체 시간표' 제목 + 요일 배지, '지난 시간 보기' 접기 줄, 방향마다 시간표 카드, 맨 아래 안내문.
 * 다 지나간 줄은 접어 두어 지금 시각 이후부터 보인다. 지난 시간 펼침은 모든 카드가 함께 따른다.
 */
export function TimetableSection({ cards, now, dayType, needsReview, unavailable = false }: Props) {
  const [showPast, setShowPast] = useState(false);
  const nowMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const hasPast = cards.some((c) => (c.timetable?.entries ?? []).some((e) => isPastEntry(e, nowMinutes)));
  return (
    <View>
      <View style={styles.header}>
        <HText variant="title" style={{ flexShrink: 1 }}>
          전체 시간표
        </HText>
        <View style={styles.dayBadge}>
          <HText weight="bold" tone="accent">
            {dayLabel(dayType)}
          </HText>
        </View>
      </View>
      {hasPast ? (
        <View style={{ marginTop: spacing.sm }}>
          <PastToggle expanded={showPast} onPress={() => setShowPast((v) => !v)} />
        </View>
      ) : null}
      {cards.map((c) => (
        <View key={c.title} style={{ marginTop: 20 }}>
          <TimetableCard title={c.title} timetable={c.timetable} nowMinutes={nowMinutes} showPast={showPast} unavailable={unavailable} />
        </View>
      ))}
      {/* 마지막 카드 → 안내문 (Figma 2:4810 아래 1083 → 2:4809 1101) */}
      <View style={{ height: 18 }} />
      <HText variant="caption" tone="inactive" style={{ textAlign: 'center' }}>
        {footerText(now, needsReview)}
      </HText>
    </View>
  );
}

/** 접어 둔 지난 시간을 펼치고 접는 줄 (2905:1921) */
function PastToggle({ expanded, onPress }: { expanded: boolean; onPress: () => void }) {
  // 보이는 줄은 28 이고, 위아래 터치 여백을 겹쳐 둘레 간격은 그대로 둔 채 누르는 칸만 44 로 넓힌다.
  // 터치 여백까지 물결이 번지지 않게 물결 대신 눌린 동안 줄만 옅게 한다.
  return (
    <HPressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={onPress} rippleColor={colors.transparent} style={styles.toggleTouch}>
      {({ pressed }) => (
        <View style={[styles.toggle, pressedDim(pressed)]}>
          <HText variant="caption" style={{ flex: 1 }}>
            {expanded ? '지난 시간 접기' : '지난 시간 보기'}
          </HText>
          <Chevron direction={expanded ? 'up' : 'down'} color={colors.text} />
        </View>
      )}
    </HPressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  dayBadge: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 30,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  toggleTouch: { paddingVertical: TOGGLE_TOUCH_PAD, marginVertical: -TOGGLE_TOUCH_PAD },
  toggle: {
    minHeight: TOGGLE_HEIGHT,
    paddingLeft: TOGGLE_PAD_LEFT,
    paddingRight: TOGGLE_PAD_RIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
});
