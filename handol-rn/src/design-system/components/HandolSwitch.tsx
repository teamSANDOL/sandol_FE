import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { colors } from '../tokens';

const TRACK_W = 70;
const TRACK_H = 32;
const TRACK_PAD = 2;
const KNOB_W = 29;
const KNOB_H = 30;
/** 노브가 왼쪽 끝에서 오른쪽 끝까지 움직이는 거리 */
const KNOB_TRAVEL = TRACK_W - TRACK_PAD * 2 - KNOB_W;
/** 노브 위치·바탕색 전환 (Flutter AnimatedContainer 150ms, 선형) */
const TIMING = { duration: 150, easing: Easing.linear };
/** 노브 그림자 (2196:552) */
const KNOB_SHADOW = '0px 4px 4px rgba(0, 0, 0, 0.25)';

/**
 * 알약 모양 스위치 + 흰 노브 (Figma 2:6123, 70x32). 그림만 그린다.
 * 누르기와 접근성(role=switch, checked)은 이 스위치를 담은 줄 전체가 맡는다.
 */
export function HandolSwitch({ value }: { value: boolean }) {
  const on = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    on.value = withTiming(value ? 1 : 0, TIMING);
  }, [value, on]);
  const trackStyle = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(on.value, [0, 1], [colors.border, colors.primary]) }));
  const knobStyle = useAnimatedStyle(() => ({ transform: [{ translateX: on.value * KNOB_TRAVEL }] }));
  return (
    <Animated.View importantForAccessibility="no-hide-descendants" style={[styles.track, trackStyle]}>
      <Animated.View style={[styles.knob, knobStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  track: { width: TRACK_W, height: TRACK_H, borderRadius: 24, paddingHorizontal: TRACK_PAD, flexDirection: 'row', alignItems: 'center' },
  knob: { width: KNOB_W, height: KNOB_H, borderRadius: KNOB_H / 2, backgroundColor: colors.white, boxShadow: KNOB_SHADOW },
});
