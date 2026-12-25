import * as SecureStore from 'expo-secure-store';

import * as tokenStorage from '../tokenStorage.web';

jest.mock('expo-secure-store');

const session = {
  accessToken: 'access',
  refreshToken: 'refresh',
  user: { id: 1, username: 'emilys', firstName: 'Emily', lastName: 'Johnson', email: 'e@example.com' },
};

describe('web token storage', () => {
  it('keeps the session in memory until it is cleared, without SecureStore', async () => {
    await tokenStorage.saveSession(session);
    expect(await tokenStorage.loadSession()).toEqual(session);

    await tokenStorage.clearSession();
    expect(await tokenStorage.loadSession()).toBeNull();
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  });
});
