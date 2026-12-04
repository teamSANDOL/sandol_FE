const mockCheck = jest.fn();
const mockStart = jest.fn();
jest.mock('expo-in-app-updates', () => ({ checkForUpdate: mockCheck, startUpdate: mockStart }));

function load(): () => Promise<void> {
  let fn!: () => Promise<void>;
  jest.isolateModules(() => {
    fn = require('../storeUpdate').promptStoreUpdate;
  });
  return fn;
}

beforeEach(() => {
  jest.clearAllMocks();
  (globalThis as { __DEV__?: boolean }).__DEV__ = false;
});

test('starts a flexible update when the store has a newer build', async () => {
  mockCheck.mockResolvedValue({ updateAvailable: true });
  await load()();
  expect(mockStart).toHaveBeenCalledWith(false);
});

test('does nothing when no update is available', async () => {
  mockCheck.mockResolvedValue({ updateAvailable: false });
  await load()();
  expect(mockStart).not.toHaveBeenCalled();
});

test('swallows errors and checks only once per launch', async () => {
  mockCheck.mockRejectedValue(new Error('not from store'));
  const prompt = load();
  await expect(prompt()).resolves.toBeUndefined();
  await prompt();
  expect(mockCheck).toHaveBeenCalledTimes(1);
});

test('skips in development', async () => {
  (globalThis as { __DEV__?: boolean }).__DEV__ = true;
  await load()();
  expect(mockCheck).not.toHaveBeenCalled();
});
