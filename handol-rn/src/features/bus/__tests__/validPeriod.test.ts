import { buildBoard } from '../board';
import { parseRemoteSchedule } from '../remoteSchedule';
import { usableOn } from '../remoteSource';

/** KST 벽시계 Date (getUTC* 가 한국 시각) */
const kst = (y: number, mo: number, d: number, h = 0, mi = 0) => new Date(Date.UTC(y, mo - 1, d, h, mi));

const ids = ['main_in', 'main_out', 'campus2_out', 'campus2_in', 'campus2_from_station', 'campus2_to_station'];
const body = (overrides: Record<string, unknown> = {}) => ({
  date: '2026-12-22',
  version: 'abc',
  day_type: 'weekday',
  valid_from: '2026-09-01',
  valid_to: '2026-12-22',
  stops: [],
  routes: [{ directions: ids.map((id) => ({ id, segments: id === 'main_out' ? [{ type: 'fixed', time: '09:00' }] : [] })) }],
  ...overrides,
});

describe('시간표 운행 기간 (TASK-191)', () => {
  it('valid_from / valid_to 를 읽는다. 없거나 null 이면 경계 없음', () => {
    expect(parseRemoteSchedule(body())).toMatchObject({ validFrom: '2026-09-01', validTo: '2026-12-22' });
    expect(parseRemoteSchedule(body({ valid_from: null, valid_to: null }))).toMatchObject({ validFrom: null, validTo: null });
  });

  it('기간이 끝난 캐시는 요일이 같아도 오늘 시간표로 쓰지 않는다', () => {
    const cached = parseRemoteSchedule(body())!;
    expect(usableOn(cached, '2026-12-22', kst(2026, 12, 22, 9))).toBe(true);
    expect(usableOn(cached, '2026-12-21', kst(2026, 12, 21, 9))).toBe(true); // 기간 안 · 같은 요일 구분
    expect(usableOn(cached, '2026-12-23', kst(2026, 12, 23, 9))).toBe(false); // 기간 밖 평일
  });

  it('기간이 없는(상시) 캐시는 요일 구분만 본다', () => {
    const cached = parseRemoteSchedule(body({ valid_from: null, valid_to: null }))!;
    expect(usableOn(cached, '2027-01-05', kst(2027, 1, 5, 9))).toBe(true);
  });

  it('내장 시간표 기간 밖이면 곧 출발 대신 확인 불가', () => {
    const b = buildBoard(null, 'schoolToJeongwang', kst(2026, 12, 23, 8, 58));
    expect(b.next.status).toBe('unavailable');
    expect(b).toMatchObject({ timetable: null, reversedTimetable: null, upcoming: [], transfers: null });
  });

  it('내장 시간표 기간 마지막 날은 그대로 안내한다', () => {
    const b = buildBoard(null, 'schoolToJeongwang', kst(2026, 12, 22, 8, 58));
    expect(b.next).toMatchObject({ status: 'upcoming', departureMinutes: 540 });
  });
});
