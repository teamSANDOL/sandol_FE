const mockUpdates = { isEnabled: true, checkForUpdateAsync: jest.fn(), fetchUpdateAsync: jest.fn(), reloadAsync: jest.fn() };
jest.mock('expo-updates', () => mockUpdates);

function load(): () => Promise<void> {
  let applyUpdate!: () => Promise<void>;
  jest.isolateModules(() => ({ applyUpdate } = require('../otaUpdate')));
  return applyUpdate;
}

describe('versionLabel', () => {
  test('shows the OTA revision next to the store version', () => {
    const { versionLabel, OTA_REVISION } = require('../otaUpdate');
    expect(versionLabel('0.3.25')).toBe(OTA_REVISION ? `v0.3.25 (OTA ${OTA_REVISION})` : 'v0.3.25');
    expect(versionLabel(null)).toBe('');
  });
});

describe('applyUpdate', () => {
  const dev = (globalThis as { __DEV__?: boolean }).__DEV__;
  beforeAll(() => void ((globalThis as { __DEV__?: boolean }).__DEV__ = false));
  afterAll(() => void ((globalThis as { __DEV__?: boolean }).__DEV__ = dev));
  beforeEach(() => jest.clearAllMocks());

  test('downloads a new update and restarts without asking', async () => {
    mockUpdates.checkForUpdateAsync.mockResolvedValue({ isAvailable: true });
    await load()();
    expect(mockUpdates.reloadAsync).toHaveBeenCalled();
  });

  test.each([
    ['there is no update', () => mockUpdates.checkForUpdateAsync.mockResolvedValue({ isAvailable: false })],
    ['the check fails', () => mockUpdates.checkForUpdateAsync.mockRejectedValue(new Error('offline'))],
  ])('continues when %s', async (_name, arrange) => {
    arrange();
    await load()();
    expect(mockUpdates.reloadAsync).not.toHaveBeenCalled();
  });
});
