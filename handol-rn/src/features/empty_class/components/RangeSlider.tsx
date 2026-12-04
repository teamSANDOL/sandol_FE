import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { hapticSelection } from '@/core/haptics';
import { colors } from '@/design-system';
import { emptyClassTheme } from '../theme';

export const THUMB_RADIUS = 12.2;
const TRACK_HEIGHT = 12;
/** 잡은 손잡이 뒤 원 반지름 (RoundSliderOverlayShape overlayRadius 20) */
const OVERLAY_RADIUS = 20;
/** 가로로 이만큼 움직여야 슬라이더가 잡는다. 세로로 먼저 움직이면 부모 스크롤에 양보한다 */
const DRAG_SLOP = 10;

export interface RangeValue {
  start: number;
  end: number;
}

interface Props {
  /** 디텐트(칸) 수. 값은 0 .. count-1 의 정수 */
  count: number;
  value: RangeValue;
  /** 드래그 중 값이 바뀔 때 */
  onChange: (v: RangeValue) => void;
  /** 손을 뗄 때 */
  onChangeEnd: (v: RangeValue) => void;
  /** 스크린리더가 읽을 현재 구간 (예: '13시부터 15시까지') */
  valueText?: (v: RangeValue) => string;
}

/** x 좌표 → 가장 가까운 칸 */
export function indexAt(x: number, width: number, count: number): number {
  const span = width - THUMB_RADIUS * 2;
  if (span <= 0 || count < 2) return 0;
  const i = Math.round(((x - THUMB_RADIUS) / span) * (count - 1));
  return Math.min(Math.max(i, 0), count - 1);
}

/**
 * 이산 두 손잡이 슬라이더 (Flutter RangeSlider + divisions). 트랙을 누르면 가까운 손잡이가 그 칸으로 옮겨 확정되고,
 * 가로로 끌면 손잡이를 움직인다. 칸이 바뀔 때마다 선택 햅틱. 두 손잡이가 겹치는 이동은 받지 않는다.
 */
export function RangeSlider({ count, value, onChange, onChangeEnd, valueText }: Props) {
  const [width, setWidth] = useState(0);
  /** 잡고 있는 손잡이 (뒤에 원을 그린다) */
  const [held, setHeld] = useState<'start' | 'end' | null>(null);
  const live = useRef({ count, value, width, onChange, onChangeEnd });
  const drag = useRef<{ thumb: 'start' | 'end'; cur: RangeValue } | null>(null);
  useLayoutEffect(() => {
    live.current = { count, value, width, onChange, onChangeEnd };
  });

  const gesture = useMemo(() => {
    const begin = (x: number) => {
      const { count: n, value: v, width: w } = live.current;
      const i = indexAt(x, w, n);
      const thumb = Math.abs(i - v.start) <= Math.abs(i - v.end) ? 'start' : 'end';
      drag.current = { thumb, cur: v };
      setHeld(thumb);
    };
    const moveTo = (x: number) => {
      const d = drag.current;
      if (!d) return;
      const { count: n, width: w } = live.current;
      const i = indexAt(x, w, n);
      const next = d.thumb === 'start' ? { start: i, end: d.cur.end } : { start: d.cur.start, end: i };
      if (next.end - next.start < 1) return;
      if (next.start === d.cur.start && next.end === d.cur.end) return;
      d.cur = next;
      hapticSelection();
      live.current.onChange(next);
    };
    const end = () => {
      const d = drag.current;
      drag.current = null;
      setHeld(null);
      if (d) live.current.onChangeEnd(d.cur);
    };
    const pan = Gesture.Pan()
      .runOnJS(true)
      .activeOffsetX([-DRAG_SLOP, DRAG_SLOP])
      .failOffsetY([-DRAG_SLOP, DRAG_SLOP])
      .onStart((e) => {
        begin(e.x - e.translationX);
        moveTo(e.x);
      })
      .onUpdate((e) => moveTo(e.x))
      .onFinalize(end);
    const tap = Gesture.Tap()
      .runOnJS(true)
      .onEnd((e, success) => {
        if (!success) return;
        begin(e.x);
        moveTo(e.x);
        end();
      });
    return Gesture.Race(pan, tap);
  }, []);

  /** 스크린리더 조작: 올리기·내리기는 구간 전체를 한 칸 옮기고, 동작 메뉴로 손잡이 하나씩 옮긴다 */
  const nudge = (start: number, end: number) => {
    if (start < 0 || end > count - 1 || end - start < 1) return;
    const next = { start, end };
    hapticSelection();
    onChange(next);
    onChangeEnd(next);
  };
  const onAccessibilityAction = ({ nativeEvent: { actionName } }: { nativeEvent: { actionName: string } }) => {
    const { start, end } = value;
    if (actionName === 'increment') nudge(start + 1, end + 1);
    else if (actionName === 'decrement') nudge(start - 1, end - 1);
    else if (actionName === 'startLater') nudge(start + 1, end);
    else if (actionName === 'startEarlier') nudge(start - 1, end);
    else if (actionName === 'endLater') nudge(start, end + 1);
    else if (actionName === 'endEarlier') nudge(start, end - 1);
  };

  const span = Math.max(width - THUMB_RADIUS * 2, 0);
  const xOf = (i: number): number => THUMB_RADIUS + (count > 1 ? (i / (count - 1)) * span : 0);
  const heldX = held ? xOf(held === 'start' ? value.start : value.end) : 0;

  return (
    <GestureDetector gesture={gesture}>
      <View
        style={styles.root}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="조회 시간 구간"
        accessibilityValue={valueText ? { text: valueText(value) } : { min: 0, max: count - 1, now: value.start }}
        accessibilityActions={A11Y_ACTIONS}
        onAccessibilityAction={onAccessibilityAction}
      >
        <View pointerEvents="none" style={styles.fill}>
          <View style={styles.track} />
          <View style={[styles.active, { left: xOf(value.start), width: xOf(value.end) - xOf(value.start) }]} />
          {held ? <View style={[styles.overlay, { left: heldX - OVERLAY_RADIUS }]} /> : null}
          <View style={[styles.thumb, { left: xOf(value.start) - THUMB_RADIUS }]} />
          <View style={[styles.thumb, { left: xOf(value.end) - THUMB_RADIUS }]} />
        </View>
      </View>
    </GestureDetector>
  );
}

const A11Y_ACTIONS = [
  { name: 'increment', label: '구간을 뒤로' },
  { name: 'decrement', label: '구간을 앞으로' },
  { name: 'startLater', label: '시작 시간 늦추기' },
  { name: 'startEarlier', label: '시작 시간 당기기' },
  { name: 'endLater', label: '끝 시간 늦추기' },
  { name: 'endEarlier', label: '끝 시간 당기기' },
];

const styles = StyleSheet.create({
  root: { height: THUMB_RADIUS * 2 },
  fill: { flex: 1, justifyContent: 'center' },
  track: { position: 'absolute', left: 0, right: 0, height: TRACK_HEIGHT, borderRadius: TRACK_HEIGHT / 2, backgroundColor: colors.track },
  active: { position: 'absolute', height: TRACK_HEIGHT, borderRadius: TRACK_HEIGHT / 2, backgroundColor: colors.primary },
  overlay: { position: 'absolute', width: OVERLAY_RADIUS * 2, height: OVERLAY_RADIUS * 2, borderRadius: OVERLAY_RADIUS, backgroundColor: emptyClassTheme.thumbOverlay },
  thumb: {
    position: 'absolute',
    width: THUMB_RADIUS * 2,
    height: THUMB_RADIUS * 2,
    borderRadius: THUMB_RADIUS,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    boxShadow: emptyClassTheme.thumbShadow,
  },
});
