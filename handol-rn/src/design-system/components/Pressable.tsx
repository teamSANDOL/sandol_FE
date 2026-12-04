import { Platform, Pressable as RNPressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../tokens';

export type HPressableProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle> | ((pressed: boolean) => StyleProp<ViewStyle>);
  /** 눌렀을 때 덮는 색. 기본은 primary 8% 물결 */
  rippleColor?: string;
  borderless?: boolean;
  /** 물결 반지름(dp). borderless 물결이 요소 밖으로 번지지 않게 할 때 준다 */
  rippleRadius?: number;
};

/** iOS 는 물결이 없어 눌린 동안 살짝 투명하게 보인다 */
const IOS_PRESSED_OPACITY = 0.7;
const iosPressed = Platform.OS === 'ios' ? { opacity: IOS_PRESSED_OPACITY } : null;
const PRESSED_DIM = { opacity: IOS_PRESSED_OPACITY };

/**
 * 물결을 끈 요소(칩)의 눌림 표시. iOS 는 HPressable 이 이미 투명도를 주므로 Android 에서만 더한다.
 */
export function pressedDim(pressed: boolean) {
  return pressed && Platform.OS !== 'ios' ? PRESSED_DIM : null;
}

/** Material InkWell 대응. Android 물결, iOS 눌림 투명도 */
export function HPressable({ style, rippleColor = 'rgba(56,130,211,0.12)', borderless = false, rippleRadius, ...rest }: HPressableProps) {
  return (
    <RNPressable
      android_ripple={{ color: rippleColor, borderless, foreground: true, radius: rippleRadius }}
      style={({ pressed }) => [typeof style === 'function' ? style(pressed) : style, pressed && iosPressed]}
      {...rest}
    />
  );
}

export const pressFeedback = colors.field;
