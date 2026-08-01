const TEMPORARY_SESSION_KEY = 'keylice:temporary-session'

/**
 * Temporary UI-only session. It will be replaced by Cognito tokens during the
 * authentication implementation; no credentials or user data are stored here.
 */
export function hasTemporarySession(): boolean {
  return sessionStorage.getItem(TEMPORARY_SESSION_KEY) === 'active'
}

export function createTemporarySession(): void {
  sessionStorage.setItem(TEMPORARY_SESSION_KEY, 'active')
}

export function clearTemporarySession(): void {
  sessionStorage.removeItem(TEMPORARY_SESSION_KEY)
}
