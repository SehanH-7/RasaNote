import * as SecureStore from 'expo-secure-store';

import { sessionSchema, type Session } from './types';

const SESSION_KEY = 'rasanote.session';

/**
 * Android and iOS: saves the session encrypted, using the Android Keystore or
 * iOS Keychain. The web version is in tokenStorage.web.ts.
 */
export async function saveSession(session: Session): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
}

/** Returns null when nothing is saved or the saved data cannot be read. */
export async function loadSession(): Promise<Session | null> {
  try {
    const saved = await SecureStore.getItemAsync(SESSION_KEY);
    return saved === null ? null : sessionSchema.parse(JSON.parse(saved));
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
