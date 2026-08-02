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

function timeout(value: string | undefined): number {
  if (!value) return DEFAULT_TIMEOUT_MS;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 1_000 && parsed <= 60_000
    ? parsed
    : DEFAULT_TIMEOUT_MS;
}

export interface AppConfig {
  apiBaseUrl: string;
  apiTimeoutMs: number;
}

export function readConfig(
  source: Record<string, string | undefined> = import.meta.env,
): AppConfig {
  return {
    apiBaseUrl: requiredUrl(source.VITE_API_BASE_URL, "VITE_API_BASE_URL"),
    apiTimeoutMs: timeout(source.VITE_API_TIMEOUT_MS),
  };
}
