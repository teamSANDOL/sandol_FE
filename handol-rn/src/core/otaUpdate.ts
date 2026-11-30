import * as Updates from 'expo-updates';

/** 느린 망에서 스플래시를 붙잡는 한도. 넘기면 이번 실행은 그대로 두고 다음 실행에 적용된다 */
const TIMEOUT_MS = 10_000;

let once: Promise<void> | null = null;

/**
 * OTA 필수 적용: 시작할 때 새 번들이 있으면 받아서 바로 다시 시작한다(묻지 않는다).
 * 스플래시에서만 부른다(사용 중이나 로그인 브라우저에서 돌아올 때 다시 시작되지 않게).
 * 오프라인 · 실패 · 시간 초과면 지금 번들로 계속한다.
 */
export function applyUpdate(): Promise<void> {
  once ??= run();
  return once;
}

async function run(): Promise<void> {
  if (__DEV__ || !Updates.isEnabled) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const download = (async () => {
    if (!(await Updates.checkForUpdateAsync()).isAvailable) return false;
    await Updates.fetchUpdateAsync();
    return true;
  })();
  const timeout = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), TIMEOUT_MS);
  });
  try {
    if (await Promise.race([download, timeout])) await Updates.reloadAsync();
  } catch {
    // 업데이트 실패가 앱 사용을 막지 않는다.
  } finally {
    clearTimeout(timer);
  }
}
