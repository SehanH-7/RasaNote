import { ApiError } from '@/services/http';
import { createStore } from '@/store/store';

import * as authApi from '../authApi';
import { login, logout, restoreSession } from '../authSlice';
import * as tokenStorage from '../tokenStorage';

jest.mock('../authApi');
jest.mock('../tokenStorage');

const api = jest.mocked(authApi);
const storage = jest.mocked(tokenStorage);

const user = {
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
  lastName: 'Johnson',
  email: 'emily@example.com',
};
const session = { accessToken: 'old-access', refreshToken: 'old-refresh', user };
const form = { username: 'emilys', password: 'emilyspass' };

const signedIn = { status: 'signedIn', user };
const signedOut = { status: 'signedOut', user: null };

beforeEach(() => jest.resetAllMocks());

describe('login', () => {
  it('saves the session and keeps tokens out of Redux', async () => {
    api.login.mockResolvedValue(session);
    const store = createStore();

    await store.dispatch(login(form));

    expect(storage.saveSession).toHaveBeenCalledWith(session);
    expect(store.getState().auth).toEqual(signedIn);
    expect(JSON.stringify(store.getState())).not.toContain('old-access');
  });

  it.each([
    [400, 'Incorrect username or password.'],
    [null, 'Could not reach the server. Check your internet connection and try again.'],
    [500, 'Something went wrong. Please try again.'],
  ])('explains a failure with status %s', async (status, message) => {
    api.login.mockRejectedValue(new ApiError(status));
    const store = createStore();

    const result = await store.dispatch(login(form));

    expect(result.payload).toBe(message);
    expect(store.getState().auth.user).toBeNull();
    expect(storage.saveSession).not.toHaveBeenCalled();
  });
});

describe('restoreSession', () => {
  async function restore() {
    const store = createStore();
    await store.dispatch(restoreSession());
    return store.getState().auth;
  }

  it('signs out when nothing is saved', async () => {
    storage.loadSession.mockResolvedValue(null);
    expect(await restore()).toEqual(signedOut);
  });

  it('signs in when the saved token still works', async () => {
    storage.loadSession.mockResolvedValue(session);
    api.getCurrentUser.mockResolvedValue(user);
    expect(await restore()).toEqual(signedIn);
  });

  it('refreshes an expired token and saves the new ones', async () => {
    const tokens = { accessToken: 'new-access', refreshToken: 'new-refresh' };
    storage.loadSession.mockResolvedValue(session);
    api.getCurrentUser.mockRejectedValue(new ApiError(401));
    api.refreshTokens.mockResolvedValue(tokens);

    expect(await restore()).toEqual(signedIn);
    expect(storage.saveSession).toHaveBeenCalledWith({ ...tokens, user });
  });

  it('clears the session when both tokens are refused', async () => {
    storage.loadSession.mockResolvedValue(session);
    api.getCurrentUser.mockRejectedValue(new ApiError(401));
    api.refreshTokens.mockRejectedValue(new ApiError(403));

    expect(await restore()).toEqual(signedOut);
    expect(storage.clearSession).toHaveBeenCalled();
  });

  it('keeps the user signed in when offline', async () => {
    storage.loadSession.mockResolvedValue(session);
    api.getCurrentUser.mockRejectedValue(new ApiError(null));

    expect(await restore()).toEqual(signedIn);
    expect(storage.clearSession).not.toHaveBeenCalled();
  });
});

describe('logout', () => {
  async function signedInStore() {
    api.login.mockResolvedValue(session);
    const store = createStore();
    await store.dispatch(login(form));
    return store;
  }

  it('clears the saved session and the user', async () => {
    const store = await signedInStore();
    await store.dispatch(logout());
    expect(storage.clearSession).toHaveBeenCalled();
    expect(store.getState().auth).toEqual(signedOut);
  });

  it('stays signed in if the saved session could not be removed', async () => {
    const store = await signedInStore();
    storage.clearSession.mockRejectedValue(new Error('Keystore error'));
    await store.dispatch(logout());
    expect(store.getState().auth).toEqual(signedIn);
  });
});
