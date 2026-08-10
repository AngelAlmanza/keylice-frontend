const DEFAULT_TIMEOUT_MS = 12_000;

function requiredUrl(value: string | undefined, name: string): string {
  if (!value)
    throw new Error(`Falta configurar ${name}. Consulta .env-example.`);
  try {
    return new URL(value).toString().replace(/\/$/, "");
  } catch {
    throw new Error(`${name} debe ser una URL absoluta válida.`);
  }
}

function requiredValue(value: string | undefined, name: string): string {
  if (!value?.trim())
    throw new Error(`Falta configurar ${name}. Consulta .env-example.`);
  return value.trim();
}

function timeout(value: string | undefined): number {
  if (!value) return DEFAULT_TIMEOUT_MS;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 1_000 && parsed <= 60_000
    ? parsed
    : DEFAULT_TIMEOUT_MS;
}

function cognitoScope(value: string | undefined): string {
  const scope = value?.trim() ?? "openid email keylice-admin/admin";
  const scopes = new Set(scope.split(/\s+/));
  const requiredScopes = ["openid", "keylice-admin/admin"];
  const missing = requiredScopes.filter((item) => !scopes.has(item));
  if (missing.length) {
    throw new Error(
      `VITE_COGNITO_SCOPE debe incluir: ${missing.join(", ")}.`,
    );
  }
  return scope;
}

export interface AppConfig {
  apiBaseUrl: string;
  apiTimeoutMs: number;
  cognito: {
    domain: string;
    clientId: string;
    redirectUri: string;
    logoutUri: string;
    scope: string;
  };
}

export function readConfig(
  source: Record<string, string | undefined> = import.meta.env,
): AppConfig {
  return {
    apiBaseUrl: requiredUrl(source.VITE_API_BASE_URL, "VITE_API_BASE_URL"),
    apiTimeoutMs: timeout(source.VITE_API_TIMEOUT_MS),
    cognito: {
      domain: requiredUrl(source.VITE_COGNITO_DOMAIN, "VITE_COGNITO_DOMAIN"),
      clientId: requiredValue(
        source.VITE_COGNITO_CLIENT_ID,
        "VITE_COGNITO_CLIENT_ID",
      ),
      redirectUri: requiredUrl(
        source.VITE_COGNITO_REDIRECT_URI,
        "VITE_COGNITO_REDIRECT_URI",
      ),
      logoutUri: requiredUrl(
        source.VITE_COGNITO_LOGOUT_URI,
        "VITE_COGNITO_LOGOUT_URI",
      ),
      scope: cognitoScope(source.VITE_COGNITO_SCOPE),
    },
  };
}
