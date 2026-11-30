import * as AuthSessionLib from 'expo-auth-session';
import { AuthCancelledError, AuthRepository } from '../authRepository';
import type { TokenStorage } from '../tokenStorage';

const mockPrompt = jest.fn();
const mockRequest = jest.fn();
jest.mock('expo-auth-session', () => ({
  ResponseType: { Code: 'code' },
  Prompt: { Login: 'login' },
  AuthRequest: jest.fn().mockImplementation((config) => {
    mockRequest(config);
    return { promptAsync: mockPrompt };
  }),
  refreshAsync: jest.fn(),
  exchangeCodeAsync: jest.fn(),
}));

const refreshAsync = AuthSessionLib.refreshAsync as jest.Mock;
const alive = { accessToken: 'new', refreshToken: 'r2', issuedAt: 0, expiresIn: 300 };
const dead = () => Object.assign(new Error('invalid_grant'), { code: 'invalid_grant' });

function setup() {
  let session: unknown = { accessToken: 'a', refreshToken: 'r', accessTokenExpiresAt: Date.now() + 300_000, refreshTokenExpiresAt: null };
  const storage = {
    read: jest.fn(async () => session),
    save: jest.fn(async (s) => void (session = s)),
    clear: jest.fn(async () => void (session = null)),
    writeForceLogin: jest.fn(async () => undefined),
  };
  return { storage, repo: new AuthRepository(storage as unknown as TokenStorage) };
}

describe('deleteAccount', () => {
  beforeEach(() => jest.clearAllMocks());

  test('opens kc_action=delete_account and signs out when the session is gone afterwards', async () => {
    const { repo, storage } = setup();
    refreshAsync.mockResolvedValueOnce(alive).mockRejectedValueOnce(dead());
    mockPrompt.mockResolvedValue({ type: 'dismiss' });
    await repo.deleteAccount();
    expect(mockRequest.mock.calls[0][0].extraParams).toEqual({ kc_action: 'delete_account' });
    expect(storage.writeForceLogin).toHaveBeenCalledWith(true);
    expect(await storage.read()).toBeNull();
  });

  test('keeps the same account: passes the username and the provider used to sign in', async () => {
    const { repo, storage } = setup();
    const idToken = `h.${btoa(JSON.stringify({ preferred_username: 'tester' }))}.s`;
    await storage.save({ ...(await storage.read()) as object, idToken, idpHint: 'Kakao' });
    refreshAsync.mockResolvedValueOnce(alive).mockRejectedValueOnce(dead());
    mockPrompt.mockResolvedValue({ type: 'dismiss' });
    await repo.deleteAccount();
    expect(mockRequest.mock.calls[0][0].extraParams).toEqual({ kc_action: 'delete_account', login_hint: 'tester', kc_idp_hint: 'Kakao' });
  });

  test.each([
    ['cancelled on the Keycloak screen', { type: 'success', params: { kc_action_status: 'cancelled' } }],
    ['browser closed and the account still exists', { type: 'dismiss' }],
  ])('keeps the session when %s', async (_name, result) => {
    const { repo, storage } = setup();
    refreshAsync.mockResolvedValue(alive);
    mockPrompt.mockResolvedValue(result);
    await expect(repo.deleteAccount()).rejects.toBeInstanceOf(AuthCancelledError);
    expect(storage.clear).not.toHaveBeenCalled();
  });

  test('fails when Keycloak redirects back without deleting (action disabled)', async () => {
    const { repo, storage } = setup();
    refreshAsync.mockResolvedValue(alive);
    mockPrompt.mockResolvedValue({ type: 'success', params: { code: 'c' } });
    await expect(repo.deleteAccount()).rejects.toThrow('탈퇴가 완료되지 않았습니다');
    expect(storage.clear).not.toHaveBeenCalled();
  });

  test('does not claim success when the refresh token expired while the screen was open', async () => {
    const { repo } = setup();
    const exp = Math.floor(Date.now() / 1000) + 60;
    const jwt = `h.${btoa(JSON.stringify({ exp }))}.s`;
    refreshAsync.mockResolvedValueOnce({ ...alive, refreshToken: jwt }).mockRejectedValue(dead());
    mockPrompt.mockImplementation(async () => {
      jest.spyOn(Date, 'now').mockReturnValue((exp + 1) * 1000);
      return { type: 'dismiss' };
    });
    await expect(repo.deleteAccount()).rejects.toThrow('확인하지 못했습니다');
    jest.restoreAllMocks();
  });

  test('does not claim success when the session was already dead', async () => {
    const { repo } = setup();
    refreshAsync.mockRejectedValue(dead());
    await expect(repo.deleteAccount()).rejects.toThrow('다시 로그인');
    expect(mockPrompt).not.toHaveBeenCalled();
  });
});
