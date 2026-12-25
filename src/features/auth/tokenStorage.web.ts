import type { Session } from './types';

/**
 * Web preview: browsers have no Keychain or Keystore, so the session is kept in
 * memory only and never written to localStorage. Refreshing the page logs you out.
 */
let currentSession: Session | null = null;

export async function saveSession(session: Session): Promise<void> {
  currentSession = session;
}

export async function loadSession(): Promise<Session | null> {
  return currentSession;
}

export async function clearSession(): Promise<void> {
  currentSession = null;
}
