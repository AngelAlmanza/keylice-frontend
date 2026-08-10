const SESSION_KEY = "keylice:auth:session";

export interface AuthSession {
  accessToken: string;
  idToken: string;
  refreshToken?: string;
  expiresAt: number;
}

export function getSession(): AuthSession | undefined {
  const value = sessionStorage.getItem(SESSION_KEY);
  if (!value) return undefined;

  try {
    const session = JSON.parse(value) as AuthSession;
    if (
      !session.accessToken ||
      !session.idToken ||
      !Number.isFinite(session.expiresAt)
    ) {
      clearSession();
      return undefined;
    }
    return session;
  } catch {
    clearSession();
    return undefined;
  }
}

export function hasAuthenticatedSession(): boolean {
  return getSession() !== undefined;
}

export function saveSession(session: AuthSession): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("keylice:auth-expired"));
}
