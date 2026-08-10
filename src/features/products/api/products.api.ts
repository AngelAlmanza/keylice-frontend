import { readConfig } from "@lib/config/env";
import { getValidAccessToken } from "@lib/auth/cognito";
import { clearSession } from "@lib/auth/session";
import type {
  Product,
  ProductInput,
  ProductWithLicenses,
} from "@lib/types/products";
import { ApiClient } from "@lib/api/client";

export interface ProductsApi {
  list(signal?: AbortSignal): Promise<Product[]>;
  getWithLicenses(
    id: string,
    signal?: AbortSignal,
  ): Promise<ProductWithLicenses>;
  create(input: ProductInput): Promise<Product>;
  update(id: string, input: ProductInput): Promise<Product>;
  remove(id: string): Promise<void>;
}

export function createProductsApi(client: ApiClient): ProductsApi {
  return {
    list: (signal) => client.request<Product[]>("/products", { signal }),
    getWithLicenses: (id, signal) =>
      client.request<ProductWithLicenses>(
        `/products/${encodeURIComponent(id)}/licenses`,
        { signal },
      ),
    create: (input) =>
      client.request<Product>("/products", { method: "POST", body: input }),
    update: (id, input) =>
      client.request<Product>(`/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: input,
      }),
    remove: (id) =>
      client.request<void>(`/products/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  };
}

let defaultApi: ProductsApi | undefined;

function getDefaultApi(): ProductsApi {
  if (!defaultApi) {
    const config = readConfig();
    defaultApi = createProductsApi(
      new ApiClient({
        baseUrl: config.apiBaseUrl,
        timeoutMs: config.apiTimeoutMs,
        getAccessToken: getValidAccessToken,
        onUnauthorized: clearSession,
      }),
    );
  }
  return defaultApi;
}

export const productsApi: ProductsApi = {
  list: (signal) => getDefaultApi().list(signal),
  getWithLicenses: (id, signal) => getDefaultApi().getWithLicenses(id, signal),
  create: (input) => getDefaultApi().create(input),
  update: (id, input) => getDefaultApi().update(id, input),
  remove: (id) => getDefaultApi().remove(id),
};
