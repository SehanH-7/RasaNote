import { z } from 'zod';

import { requestJson } from '@/services/http';

import { sessionSchema, tokensSchema, userSchema, type Session, type Tokens, type User } from './types';
import type { LoginForm, RegisterForm } from './validation';

const BASE_URL = 'https://dummyjson.com';

/** DummyJSON returns the tokens and user details together, so we separate them. */
const loginResponseSchema = tokensSchema.extend(userSchema.shape);

export async function login({ username, password }: LoginForm): Promise<Session> {
  const { accessToken, refreshToken, ...user } = await requestJson(
    `${BASE_URL}/auth/login`,
    loginResponseSchema,
    { method: 'POST', body: { username, password } },
  );
  return sessionSchema.parse({ accessToken, refreshToken, user });
}

/**
 * Simulated: DummyJSON replies as if it created the user but saves nothing.
 * The password is left out because the demo service has no use for it.
 */
export async function register({ firstName, lastName, email, username }: RegisterForm): Promise<void> {
  await requestJson(`${BASE_URL}/users/add`, z.object({ id: z.number() }), {
    method: 'POST',
    body: { firstName, lastName, email, username },
  });
}

export function getCurrentUser(accessToken: string): Promise<User> {
  return requestJson(`${BASE_URL}/auth/me`, userSchema, { accessToken });
}

export function refreshTokens(refreshToken: string): Promise<Tokens> {
  return requestJson(`${BASE_URL}/auth/refresh`, tokensSchema, {
    method: 'POST',
    body: { refreshToken },
  });
}
