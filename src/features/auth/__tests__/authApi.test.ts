import { ApiError } from '@/services/http';

import * as authApi from '../authApi';

const fetchMock = jest.fn();
const originalFetch = globalThis.fetch;

function reply(status: number, body: unknown) {
  fetchMock.mockResolvedValueOnce({ ok: status < 400, status, json: async () => body });
}

const user = {
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
  lastName: 'Johnson',
  email: 'emily@example.com',
};

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});
afterAll(() => {
  globalThis.fetch = originalFetch;
});

it('separates the tokens from the user and never accepts token cookies', async () => {
  reply(200, { ...user, accessToken: 'access', refreshToken: 'refresh', gender: 'female' });

  const session = await authApi.login({ username: 'emilys', password: 'emilyspass' });

  expect(session).toEqual({ accessToken: 'access', refreshToken: 'refresh', user });
  expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: 'omit' });
});

it('drops the password that DummyJSON returns with the profile', async () => {
  reply(200, { ...user, password: 'emilyspass' });

  await expect(authApi.getCurrentUser('access')).resolves.toEqual(user);
});

it('does not send the password when registering', async () => {
  reply(201, { id: 209 });

  await authApi.register({
    firstName: 'Nimal',
    lastName: 'Perera',
    email: 'nimal@example.com',
    username: 'nimal_p',
    password: 'cooking123',
    confirmPassword: 'cooking123',
  });

  expect(fetchMock.mock.calls[0][1].body).not.toContain('cooking123');
});

it('tells a refused request apart from no connection', async () => {
  reply(401, {});
  await expect(authApi.getCurrentUser('bad')).rejects.toEqual(new ApiError(401));

  fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
  await expect(authApi.getCurrentUser('access')).rejects.toMatchObject({ status: null });
});
