import * as SecureStore from 'expo-secure-store';

import * as tokenStorage from '../tokenStorage';

jest.mock('expo-secure-store');

const secureStore = jest.mocked(SecureStore);

const session = {
  accessToken: 'access',
  refreshToken: 'refresh',
  user: { id: 1, username: 'emilys', firstName: 'Emily', lastName: 'Johnson', email: 'e@example.com' },
};

beforeEach(() => jest.resetAllMocks());

describe('native token storage', () => {
  it('reads back what it saved in SecureStore', async () => {
    await tokenStorage.saveSession(session);
    const [key, value] = secureStore.setItemAsync.mock.calls[0];
    secureStore.getItemAsync.mockResolvedValue(value);

    expect(await tokenStorage.loadSession()).toEqual(session);
    expect(secureStore.getItemAsync).toHaveBeenCalledWith(key);
  });

  it.each(['not json', '{"accessToken":"only"}'])('ignores damaged data: %s', async (value) => {
    secureStore.getItemAsync.mockResolvedValue(value);
    expect(await tokenStorage.loadSession()).toBeNull();
  });

  it('treats an unreadable Keystore as signed out', async () => {
    secureStore.getItemAsync.mockRejectedValue(new Error('Could not decrypt'));
    expect(await tokenStorage.loadSession()).toBeNull();
  });
});
