import { readConfig } from "@lib/config/env";
import {
  clearSession,
  getSession,
  saveSession,
  type AuthSession,
} from "./session";

const PKCE_TRANSACTION_KEY = "keylice:auth:pkce";
const TOKEN_REFRESH_BUFFER_MS = 30_000;

interface PkceTransaction {
  state: string;
  verifier: string;
}

interface TokenResponse {
  access_token?: string;
  id_token?: string;
  refresh_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
}

function encodeBase64Url(bytes: Uint8Array): string {
  let value = "";
  for (const byte of bytes) value += String.fromCharCode(byte);
  return btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomValue(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return encodeBase64Url(bytes);
}

async function codeChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  return encodeBase64Url(new Uint8Array(digest));
}

function tokenEndpoint(domain: string): string {
  return new URL("/oauth2/token", domain).toString();
}

async function requestTokens(
  parameters: URLSearchParams,
): Promise<TokenResponse> {
  const response = await fetch(tokenEndpoint(readConfig().cognito.domain), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: parameters,
  });
  const payload = (await response.json().catch(() => ({}))) as TokenResponse;
  if (!response.ok || !payload.access_token) {
    throw new Error(
      payload.error_description ?? "Cognito no pudo completar la autenticación.",
    );
  }
  return payload;
}

function sessionFromTokenResponse(
  tokens: TokenResponse,
  previous?: AuthSession,
): AuthSession {
  if (!tokens.access_token || !tokens.id_token || !tokens.expires_in) {
    throw new Error("Cognito devolvió una respuesta de autenticación incompleta.");
  }
  return {
    accessToken: tokens.access_token,
    idToken: tokens.id_token,
    refreshToken: tokens.refresh_token ?? previous?.refreshToken,
    expiresAt: Date.now() + tokens.expires_in * 1_000,
  };
}

export async function startLogin(): Promise<void> {
  const config = readConfig();
  const transaction: PkceTransaction = {
    state: randomValue(),
    verifier: randomValue(),
  };
  sessionStorage.setItem(PKCE_TRANSACTION_KEY, JSON.stringify(transaction));

  const authorizationUrl = new URL("/oauth2/authorize", config.cognito.domain);
  authorizationUrl.search = new URLSearchParams({
    client_id: config.cognito.clientId,
    code_challenge: await codeChallenge(transaction.verifier),
    code_challenge_method: "S256",
    redirect_uri: config.cognito.redirectUri,
    response_type: "code",
    scope: config.cognito.scope,
    state: transaction.state,
  }).toString();

  window.location.assign(authorizationUrl.toString());
}

export async function completeLogin(): Promise<void> {
  const parameters = new URLSearchParams(window.location.search);
  const error = parameters.get("error");
  if (error) {
    throw new Error(
      parameters.get("error_description") ??
        "Cognito rechazó el inicio de sesión.",
    );
  }

  const code = parameters.get("code");
  const state = parameters.get("state");
  const storedTransaction = sessionStorage.getItem(PKCE_TRANSACTION_KEY);
  sessionStorage.removeItem(PKCE_TRANSACTION_KEY);
  if (!code || !state || !storedTransaction) {
    throw new Error("La respuesta de inicio de sesión no es válida.");
  }

  let transaction: PkceTransaction;
  try {
    transaction = JSON.parse(storedTransaction) as PkceTransaction;
  } catch {
    throw new Error("No se pudo validar el inicio de sesión.");
  }
  if (transaction.state !== state || !transaction.verifier) {
    throw new Error("La respuesta de inicio de sesión no coincide con la solicitud.");
  }

  const config = readConfig();
  const tokens = await requestTokens(
    new URLSearchParams({
      client_id: config.cognito.clientId,
      code,
      code_verifier: transaction.verifier,
      grant_type: "authorization_code",
      redirect_uri: config.cognito.redirectUri,
    }),
  );
  saveSession(sessionFromTokenResponse(tokens));
}

export async function getValidAccessToken(): Promise<string | undefined> {
  const session = getSession();
  if (!session) return undefined;
  if (session.expiresAt > Date.now() + TOKEN_REFRESH_BUFFER_MS) {
    return session.accessToken;
  }
  if (!session.refreshToken) {
    clearSession();
    return undefined;
  }

  try {
    const config = readConfig();
    const tokens = await requestTokens(
      new URLSearchParams({
        client_id: config.cognito.clientId,
        grant_type: "refresh_token",
        refresh_token: session.refreshToken,
      }),
    );
    const refreshed = sessionFromTokenResponse(tokens, session);
    saveSession(refreshed);
    return refreshed.accessToken;
  } catch {
    clearSession();
    return undefined;
  }
}

export function logout(): void {
  const config = readConfig();
  clearSession();
  const logoutUrl = new URL("/logout", config.cognito.domain);
  logoutUrl.search = new URLSearchParams({
    client_id: config.cognito.clientId,
    logout_uri: config.cognito.logoutUri,
  }).toString();
  window.location.assign(logoutUrl.toString());
}
