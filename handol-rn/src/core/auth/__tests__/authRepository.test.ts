import * as AuthSessionLib from 'expo-auth-session';
import { AppState } from 'react-native';
import { AuthCancelledError, AuthRepository } from '../authRepository';
import type { TokenStorage } from '../tokenStorage';

const mockPrompt = jest.fn();
const mockRequest = jest.fn();
jest.mock('expo-auth-session', () => ({
  ResponseType: { Code: 'code' },
  Prompt: { Login: 'login' },
  AuthRequest: jest.fn().mockImplementation((config) => {
    mockRequest(config);
    return { promptAsync: mockPrompt, codeVerifier: `v${mockRequest.mock.calls.length}` };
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

describe('login: authentication_expired', () => {
  const expired = { type: 'error', error: { code: 'temporarily_unavailable', description: 'authentication_expired' } };
  const ok = { type: 'success', params: { code: 'c' } };
  const exchange = AuthSessionLib.exchangeCodeAsync as jest.Mock;

  function loginSetup(forceLogin = false) {
    const { storage } = setup();
    Object.assign(storage, { readForceLogin: jest.fn(async () => forceLogin) });
    return new AuthRepository(storage as unknown as TokenStorage);
  }

  beforeEach(() => {
    jest.clearAllMocks();
    mockPrompt.mockReset();
    exchange.mockResolvedValue(alive);
  });

  test('restarts once with a new request and signs in', async () => {
    mockPrompt.mockResolvedValueOnce(expired).mockResolvedValueOnce(ok);
    await expect(loginSetup().login({ idpHint: 'Kakao' })).resolves.toMatchObject({ accessToken: 'new' });
    // 새 AuthRequest = 새 state · PKCE
    expect(AuthSessionLib.AuthRequest).toHaveBeenCalledTimes(2);
    expect(mockRequest.mock.calls[1][0]).toEqual(mockRequest.mock.calls[0][0]);
    expect(exchange.mock.calls[0][0].extraParams).toEqual({ code_verifier: 'v2' });
  });

  test.each([
    [false, undefined],
    [true, 'login'],
  ])('reopens sign-up on the login screen (forceLogin %s)', async (forceLogin, prompt) => {
    mockPrompt.mockResolvedValueOnce(expired).mockResolvedValueOnce(ok);
    await loginSetup(forceLogin).login({ signUp: true });
    expect(mockRequest.mock.calls.map((c) => c[0].prompt)).toEqual(['create', prompt]);
  });

  test('reports the error when it happens twice', async () => {
    mockPrompt.mockResolvedValue(expired);
    await expect(loginSetup().login()).rejects.toThrow('로그인에 실패했습니다');
    expect(mockPrompt).toHaveBeenCalledTimes(2);
  });

  test.each([
    ['the user cancels', { type: 'cancel' }],
    ['the browser is dismissed', { type: 'dismiss' }],
    ['access_denied', { type: 'error', error: { code: 'access_denied', description: 'authentication_expired' } }],
    ['another description', { type: 'error', error: { code: 'temporarily_unavailable', description: 'maintenance' } }],
    ['state does not match', { type: 'error', error: { code: 'state_mismatch' } }],
  ])('does not retry when %s', async (_name, result) => {
    mockPrompt.mockResolvedValue(result);
    await expect(loginSetup().login()).rejects.toThrow();
    expect(mockPrompt).toHaveBeenCalledTimes(1);
  });

  describe('when the response arrives in the background', () => {
    const state = AppState.currentState;
    const remove = jest.fn();
    let onChange: (s: string) => void;

    beforeEach(() => {
      jest.useFakeTimers();
      AppState.currentState = 'background';
      jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
        onChange = listener as (s: string) => void;
        return { remove } as never;
      });
      mockPrompt.mockResolvedValueOnce(expired).mockResolvedValueOnce(ok);
    });

    afterEach(() => {
      jest.restoreAllMocks();
      jest.useRealTimers();
      AppState.currentState = state;
    });

    test('waits until the app is active again before reopening the browser', async () => {
      const done = loginSetup().login();
      await jest.advanceTimersByTimeAsync(20);
      expect(mockPrompt).toHaveBeenCalledTimes(1);
      onChange('active');
      await jest.advanceTimersByTimeAsync(0);
      await done;
      expect(mockPrompt).toHaveBeenCalledTimes(2);
      expect(remove).toHaveBeenCalledTimes(1);
      expect(jest.getTimerCount()).toBe(0);
    });

    test('gives up with the login error when the app does not become active in time', async () => {
      let failure: unknown;
      loginSetup().login().catch((e) => (failure = e));
      await jest.advanceTimersByTimeAsync(60_000);
      expect(failure).toEqual(new Error('로그인에 실패했습니다'));
      expect(remove).toHaveBeenCalledTimes(1);
      expect(mockPrompt).toHaveBeenCalledTimes(1);
    });

    test('does not reopen the browser on a late return, even if timers were paused', async () => {
      let failure: unknown;
      loginSetup().login().catch((e) => (failure = e));
      await jest.advanceTimersByTimeAsync(0);
      jest.setSystemTime(Date.now() + 60_000); // 시각만 흐르고 타이머는 돌지 않았다
      onChange('active');
      await jest.advanceTimersByTimeAsync(0);
      expect(failure).toEqual(new Error('로그인에 실패했습니다'));
      expect(mockPrompt).toHaveBeenCalledTimes(1);
      expect(jest.getTimerCount()).toBe(0);
    });
  });
});
