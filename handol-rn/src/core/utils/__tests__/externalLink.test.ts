import { Linking } from 'react-native';
import { openExternalLink } from '../externalLink';

jest.mock('@/design-system/components/toast', () => ({ showToast: jest.fn() }));

test('열리는 중에 다시 누르면 무시하고, 잠깐 뒤에는 다시 열 수 있다', async () => {
  jest.useFakeTimers();
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);

  const [first, second] = await Promise.all([openExternalLink('https://a.kr'), openExternalLink('https://a.kr')]);
  expect([first, second]).toEqual([true, false]);
  expect(await openExternalLink('https://a.kr')).toBe(false);

  jest.advanceTimersByTime(1000);
  expect(await openExternalLink('https://a.kr')).toBe(true);
  expect(open).toHaveBeenCalledTimes(2);
  jest.useRealTimers();
});
