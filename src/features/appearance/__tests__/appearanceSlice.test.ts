import AsyncStorage from '@react-native-async-storage/async-storage';

import * as authApi from '@/features/auth/authApi';
import { login, logout } from '@/features/auth/authSlice';
import { createStore } from '@/store/store';

import {
  chooseTheme,
  loadTheme,
  resolveScheme,
  selectIsThemeLoaded,
  selectThemePreference,
} from '../appearanceSlice';

jest.mock('@/features/auth/authApi');
jest.mock('@/features/auth/tokenStorage');

const storage = jest.mocked(AsyncStorage);

/** A new store with the same phone storage is what an app restart looks like. */
async function restart() {
  const store = createStore();
  await store.dispatch(loadTheme());
  return store;
}

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
});

describe('resolveScheme', () => {
  it('follows the phone when System is chosen', () => {
    expect(resolveScheme('system', 'dark')).toBe('dark');
    expect(resolveScheme('system', 'light')).toBe('light');
  });

  it('uses light when the phone does not say', () => {
    expect(resolveScheme('system', null)).toBe('light');
  });

  it('ignores the phone when Light or Dark is chosen', () => {
    expect(resolveScheme('light', 'dark')).toBe('light');
    expect(resolveScheme('dark', 'light')).toBe('dark');
  });
});

describe('theme preference', () => {
  it('follows the phone the first time the app opens', async () => {
    const store = createStore();
    expect(selectIsThemeLoaded(store.getState())).toBe(false);

    await store.dispatch(loadTheme());

    expect(selectThemePreference(store.getState())).toBe('system');
    expect(selectIsThemeLoaded(store.getState())).toBe(true);
  });

  it.each(['dark', 'light', 'system'] as const)('remembers %s after a restart', async (choice) => {
    const store = await restart();
    await store.dispatch(chooseTheme('dark'));
    await store.dispatch(chooseTheme(choice));

    expect(selectThemePreference((await restart()).getState())).toBe(choice);
  });

  it('changes the theme before saving has finished', async () => {
    const store = await restart();

    const saving = store.dispatch(chooseTheme('dark'));

    expect(selectThemePreference(store.getState())).toBe('dark');
    await saving;
  });

  it('keeps the new theme and reports the problem when saving fails', async () => {
    const store = await restart();
    storage.setItem.mockRejectedValueOnce(new Error('disk full'));

    const result = await store.dispatch(chooseTheme('dark'));

    expect(chooseTheme.rejected.match(result)).toBe(true);
    expect(selectThemePreference(store.getState())).toBe('dark');
  });

  it('follows the phone when the saved value is damaged', async () => {
    await AsyncStorage.setItem('rasanote.theme', 'purple');

    expect(selectThemePreference((await restart()).getState())).toBe('system');
  });

  it('still opens the app when storage cannot be read', async () => {
    storage.getItem.mockRejectedValueOnce(new Error('unreadable'));

    const store = await restart();

    expect(selectThemePreference(store.getState())).toBe('system');
    expect(selectIsThemeLoaded(store.getState())).toBe(true);
  });

  it('belongs to the phone, so it stays after login and logout', async () => {
    const store = await restart();
    await store.dispatch(chooseTheme('dark'));
    const user = { id: 1, username: 'u', firstName: 'A', lastName: 'B', email: 'a@b.lk' };
    jest
      .mocked(authApi.login)
      .mockResolvedValueOnce({ accessToken: 'access', refreshToken: 'refresh', user });

    await store.dispatch(login({ username: 'u', password: 'password1' }));
    await store.dispatch(logout());

    expect(selectThemePreference(store.getState())).toBe('dark');
  });
});
