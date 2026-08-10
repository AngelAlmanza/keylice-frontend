import axios, {
  AxiosError,
  type AxiosAdapter,
  type AxiosInstance,
} from "axios";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiEnvelope<T> {
  data?: T;
  error?: string;
  code?: string;
}

export interface ApiClientOptions {
  baseUrl: string;
  timeoutMs?: number;
  adapter?: AxiosAdapter;
  instance?: AxiosInstance;
  getAccessToken?: () => Promise<string | undefined>;
  onUnauthorized?: () => void;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
}

const NETWORK_ERROR =
  "No se pudo conectar con el API. Revisa tu conexión e inténtalo de nuevo.";

export class ApiClient {
  private readonly http: AxiosInstance;
  private readonly getAccessToken?: () => Promise<string | undefined>;
  private readonly onUnauthorized?: () => void;

  constructor({
    baseUrl,
    timeoutMs = 12_000,
    adapter,
    instance,
    getAccessToken,
    onUnauthorized,
  }: ApiClientOptions) {
    this.getAccessToken = getAccessToken;
    this.onUnauthorized = onUnauthorized;
    this.http =
      instance ??
      axios.create({
        baseURL: baseUrl.replace(/\/$/, ""),
        timeout: timeoutMs,
        adapter,
        // El cliente convierte el envelope de error en ApiError para mantener
        // un único contrato, incluso cuando el API responde 4xx o 5xx.
        validateStatus: () => true,
      });
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const method = options.method ?? "GET";
    const response = await this.execute(path, options, method);
    if (response.status === 204) return undefined as T;

    const payload = response.data as ApiEnvelope<T>;
    if (response.status < 200 || response.status >= 300) {
      if (response.status === 401) this.onUnauthorized?.();
      throw new ApiError(
        payload?.error ?? "El API no pudo completar la operación.",
        response.status,
        payload?.code,
      );
    }
    if (!payload || !("data" in payload)) {
      throw new ApiError(
        "El API devolvió una respuesta sin datos.",
        response.status,
        payload?.code,
      );
    }
    return payload.data as T;
  }

  private async execute(path: string, options: RequestOptions, method: string) {
    const accessToken = await this.getAccessToken?.();
    if (this.getAccessToken && !accessToken) {
      throw new ApiError(
        "Tu sesión venció. Inicia sesión nuevamente.",
        401,
        "SESSION_EXPIRED",
      );
    }
    const headers: Record<string, string> = {};
    if (options.body !== undefined) headers["Content-Type"] = "application/json";
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

    try {
      return await this.http.request({
        url: path,
        method,
        params: options.query,
        data: options.body,
        signal: options.signal,
        headers: Object.keys(headers).length ? headers : undefined,
      });
    } catch (error) {
      if (this.isAbort(error, options.signal)) throw error;
      if (method !== "GET")
        throw new ApiError(NETWORK_ERROR, 0, "NETWORK_ERROR");

      try {
        return await this.http.request({
          url: path,
          method,
          params: options.query,
          signal: options.signal,
          headers: Object.keys(headers).length ? headers : undefined,
        });
      } catch (retryError) {
        if (this.isAbort(retryError, options.signal)) throw retryError;
        throw new ApiError(NETWORK_ERROR, 0, "NETWORK_ERROR");
      }
    }
  }

  private isAbort(error: unknown, externalSignal?: AbortSignal): boolean {
    return (
      externalSignal?.aborted === true ||
      axios.isCancel(error) ||
      (error instanceof AxiosError && error.code === AxiosError.ERR_CANCELED)
    );
  }
}
