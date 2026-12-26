import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { ApiError } from '@/services/http';

import * as authApi from './authApi';
import * as tokenStorage from './tokenStorage';
import type { Session, User } from './types';
import type { LoginForm, RegisterForm } from './validation';

type AuthState = {
  /** `restoring` lasts from app launch until we know if a saved session is valid. */
  status: 'restoring' | 'signedOut' | 'signedIn';
  /** Tokens are deliberately not kept in Redux, only in tokenStorage. */
  user: User | null;
};

const initialState: AuthState = { status: 'restoring', user: null };

function toMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === null) {
    return 'Could not reach the server. Check your internet connection and try again.';
  }
  return 'Something went wrong. Please try again.';
}

/** True when the server answered and refused the token, not when we are offline. */
function isRejected(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 401 || error.status === 403);
}

export const login = createAsyncThunk<User, LoginForm, { rejectValue: string }>(
  'auth/login',
  async (form, { rejectWithValue }) => {
    try {
      const session = await authApi.login(form);
      await tokenStorage.saveSession(session);
      return session.user;
    } catch (error) {
      if (error instanceof ApiError && (error.status === 400 || error.status === 401)) {
        return rejectWithValue('Incorrect username or password.');
      }
      return rejectWithValue(toMessage(error));
    }
  },
);

export const register = createAsyncThunk<void, RegisterForm, { rejectValue: string }>(
  'auth/register',
  async (form, { rejectWithValue }) => {
    try {
      await authApi.register(form);
    } catch (error) {
      return rejectWithValue(toMessage(error));
    }
  },
);

async function refreshSession(session: Session): Promise<User | null> {
  try {
    const tokens = await authApi.refreshTokens(session.refreshToken);
    await tokenStorage.saveSession({ ...tokens, user: session.user });
    return session.user;
  } catch (error) {
    if (!isRejected(error)) {
      return session.user;
    }
    await tokenStorage.clearSession();
    return null;
  }
}

/**
 * Runs once at launch. An expired access token is refreshed. The user is only
 * logged out if the server refuses both tokens, so being offline does not log
 * them out.
 */
export const restoreSession = createAsyncThunk<User | null>('auth/restoreSession', async () => {
  const session = await tokenStorage.loadSession();
  if (!session) {
    return null;
  }

  try {
    return await authApi.getCurrentUser(session.accessToken);
  } catch (error) {
    return isRejected(error) ? refreshSession(session) : session.user;
  }
});

export const logout = createAsyncThunk('auth/logout', () => tokenStorage.clearSession());

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    const signOut = (): AuthState => ({ status: 'signedOut', user: null });

    builder
      .addCase(login.fulfilled, (_state, { payload }) => ({ status: 'signedIn', user: payload }))
      .addCase(restoreSession.fulfilled, (_state, { payload }) =>
        payload ? { status: 'signedIn', user: payload } : signOut(),
      )
      .addCase(restoreSession.rejected, signOut)
      // If clearing the saved session fails, the user stays signed in and sees an error.
      .addCase(logout.fulfilled, signOut);
  },
});

export const authReducer = authSlice.reducer;
