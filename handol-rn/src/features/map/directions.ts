import { Linking } from 'react-native';
import { openExternalLink } from '@/core/utils/externalLink';

/** 연타로 외부 앱이 두 번 열리지 않게, 한 번 연 뒤 이 시간 동안은 다시 열지 않는다 */
const REOPEN_GUARD_MS = 1000;
let openedAt = 0;

/** 도보 길찾기. 네이버 지도 앱이 있으면 앱으로, 없으면 카카오맵 웹 길찾기로 연다. */
export async function openDirections(name: string, latitude: number, longitude: number): Promise<void> {
  const now = Date.now();
  if (now - openedAt < REOPEN_GUARD_MS) return;
  openedAt = now;
  const label = encodeURIComponent(name);
  try {
    await Linking.openURL(`nmap://route/walk?dlat=${latitude}&dlng=${longitude}&dname=${label}&appname=app.handol.student`);
    return;
  } catch {
    // 앱이 없으면 웹으로 넘어간다.
  }
  await openExternalLink(`https://map.kakao.com/link/to/${label},${latitude},${longitude}`);
}
