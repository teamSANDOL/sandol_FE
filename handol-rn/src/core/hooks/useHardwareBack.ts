import { useCallback, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect } from 'expo-router';

/**
 * 안드로이드 시스템 뒤로가기. 화면이 포커스이고 enabled 일 때만 듣는다.
 * handler 가 true 를 돌려주면 처리한 것으로 보고, false 면 앞서 등록된 처리(셸 · 스택)에 넘긴다.
 * 나중에 등록된 것이 먼저 불리므로, 열린 시트가 화면보다, 화면이 탭 셸보다 먼저 받는다.
 */
export function useHardwareBack(handler: () => boolean, enabled = true): void {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  });
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return undefined;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => handlerRef.current());
      return () => sub.remove();
    }, [enabled]),
  );
}
