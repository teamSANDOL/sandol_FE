import { isoDate } from '@/core/utils/dateFormatter';
import { builtinCovers, builtinTimetable, dayTypeOf } from './scheduleData';
import { calculateNextShuttle, upcomingEntries, withTransfer } from './nextShuttle';
import { reversedDirection, type NextShuttle, type ShuttleDirection, type ShuttleEntry, type ShuttleTimetable } from './model';
import { remoteTimetable, type RemoteSchedule } from './remoteSchedule';
import { computeConnections, legsOf, type ShuttleConnection } from './transfer';

/**
 * 방향별 오늘 시간표. 서버 시간표가 있으면 그것을, 없으면 내장 시간표를 앱 공휴일 목록으로 고른다.
 * 오늘이 내장 시간표 운행 기간 밖이면 null. now = KST 벽시계 Date
 */
export function timetableOf(schedule: RemoteSchedule | null, direction: ShuttleDirection, now: Date): ShuttleTimetable | null {
  if (schedule) return remoteTimetable(schedule, direction);
  return builtinCovers(isoDate(now)) ? builtinTimetable(direction, dayTypeOf(now)) : null;
}

/** 서버 · 캐시 · 내장 어느 것도 오늘(운행 기간 안)에 맞지 않을 때 */
const UNAVAILABLE: NextShuttle = {
  status: 'unavailable',
  statusLabel: '시간표 확인 불가',
  subText: '운행 기간이 지난 시간표예요. 학교 공지를 확인해 주세요.',
};

export interface ShuttleBoard {
  timetable: ShuttleTimetable | null;
  /** 반대 방향 시간표 (시간표 화면 두 번째 카드) */
  reversedTimetable: ShuttleTimetable | null;
  next: NextShuttle;
  upcoming: ShuttleEntry[];
  /** 정왕역 ↔ 제2캠퍼스만. 본교를 거치지 않으면 null */
  transfers: ShuttleConnection[] | null;
}

/** 홈 카드와 셔틀 화면이 함께 쓰는 한 방향의 계산 결과 */
export function buildBoard(schedule: RemoteSchedule | null, direction: ShuttleDirection, now: Date): ShuttleBoard {
  if (!schedule && !builtinCovers(isoDate(now))) {
    return { timetable: null, reversedTimetable: null, next: UNAVAILABLE, upcoming: [], transfers: null };
  }
  const nowMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const timetable = timetableOf(schedule, direction, now);
  const legs = legsOf(direction);
  const transfers = legs
    ? computeConnections(timetableOf(schedule, legs[0], now), timetableOf(schedule, legs[1], now), nowMinutes)
    : null;
  return {
    timetable,
    reversedTimetable: timetableOf(schedule, reversedDirection(direction), now),
    next: withTransfer(calculateNextShuttle(timetable, nowMinutes), transfers),
    upcoming: upcomingEntries(timetable, nowMinutes),
    transfers,
  };
}
