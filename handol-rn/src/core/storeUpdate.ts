import { checkForUpdate, startUpdate } from 'expo-in-app-updates';

let once: Promise<void> | null = null;

/**
 * 스토어에 더 높은 빌드가 있으면 업데이트를 띄운다. 앱 실행마다 한 번, 화면 이동을 막지 않는다.
 * Android: Play 앱 내 업데이트(유연 업데이트, 받은 뒤 앱이 다시 시작된다). 내부 테스트 트랙에서도 동작한다.
 * iOS: App Store 에 더 높은 버전이 있으면 앱 위에 스토어 페이지를 띄운다. 스토어에 없으면 아무것도 하지 않는다.
 * 오프라인·스토어 밖 설치(adb, 에뮬레이터)·실패는 조용히 넘긴다.
 */
export function promptStoreUpdate(): Promise<void> {
  once ??= run();
  return once;
}

async function run(): Promise<void> {
  if (__DEV__) return;
  try {
    if ((await checkForUpdate()).updateAvailable) await startUpdate(false);
  } catch {
    // 업데이트 확인 실패가 앱 사용을 막지 않는다.
  }
}
