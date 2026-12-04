import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors, radius } from '../tokens';
import { typography } from '../typography';
import { Icon } from './Icon';

type Props = {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  accessibilityLabel: string;
  /** 오른쪽 끝 요소 (공지의 필터 아이콘 · 지우기 버튼). 자리 여백은 호출부가 정한다 */
  trailing?: ReactNode;
  onFocusChange?: (isFocused: boolean) => void;
  autoCorrect?: boolean;
};

/** 검색칸 높이 (Figma 공지 2:6056 · 조직도 2:5988 · 지도 2:4993 모두 51) */
export const SEARCH_FIELD_HEIGHT = 51;
/** 돋보기 24 가 x11(테두리 1 안쪽 10), 글자가 x46 에서 시작한다 */
const ICON_LEFT = 10;
const ICON_SLOT = 45;
/** 오른쪽 요소가 없을 때 글자 끝 여백 */
const INPUT_END = 12;

/** 돋보기 + 입력칸 검색창 (HandolSearchField). 공지 · 조직도 · 지도가 같은 시안을 쓴다 */
export function HandolSearchField({ value, onChange, placeholder, accessibilityLabel, trailing, onFocusChange, autoCorrect }: Props) {
  return (
    <View style={styles.box}>
      <View style={styles.icon}>
        <Icon name="orgSearch" />
      </View>
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={onFocusChange ? () => onFocusChange(true) : undefined}
        onBlur={onFocusChange ? () => onFocusChange(false) : undefined}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        autoCorrect={autoCorrect}
        accessibilityLabel={accessibilityLabel}
        style={[styles.input, { paddingRight: trailing ? 0 : INPUT_END }]}
      />
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    height: SEARCH_FIELD_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  icon: { width: ICON_SLOT, paddingLeft: ICON_LEFT },
  input: { ...typography.caption, flex: 1, height: SEARCH_FIELD_HEIGHT - 2, paddingVertical: 0, paddingLeft: 0, color: colors.text },
});
