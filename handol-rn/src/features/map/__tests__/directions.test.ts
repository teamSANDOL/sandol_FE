jest.mock('react-native', () => ({ Linking: { openURL: jest.fn(() => Promise.resolve()) } }));
jest.mock('@/core/utils/externalLink', () => ({ openExternalLink: jest.fn() }));

import { Linking } from 'react-native';
import { openDirections } from '../directions';

test('길찾기를 연달아 누르면 외부 앱은 한 번만 열린다', async () => {
  const now = jest.spyOn(Date, 'now').mockReturnValue(10_000);
  await openDirections('A동', 37, 126);
  await openDirections('A동', 37, 126);
  expect(Linking.openURL).toHaveBeenCalledTimes(1);

  // 막는 시간이 지나면 다시 열린다
  now.mockReturnValue(11_500);
  await openDirections('A동', 37, 126);
  expect(Linking.openURL).toHaveBeenCalledTimes(2);
  now.mockRestore();
});
