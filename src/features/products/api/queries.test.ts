import { QueryClient } from "@tanstack/svelte-query";
import { describe, expect, it, vi } from "vitest";
import type { ProductsApi } from "./products.api";
import { productQueryKeys, productsListQueryOptions } from "./queries";

function createApi(overrides: Partial<ProductsApi> = {}): ProductsApi {
  return {
    list: vi.fn().mockResolvedValue([]),
    getWithLicenses: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    ...overrides,
  };
}
function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
}

describe("consultas de productos", () => {
  it("cachea una lista vacía como un resultado exitoso y deduplica solicitudes simultáneas", async () => {
    const api = createApi();
    const client = createQueryClient();
    const options = productsListQueryOptions(api);
    const [first, second] = await Promise.all([
      client.fetchQuery(options),
      client.fetchQuery(options),
    ]);
    const cached = client.getQueryData(productQueryKeys.list());
    await client.fetchQuery(options);
    expect(first).toEqual([]);
    expect(second).toEqual([]);
    expect(cached).toEqual([]);
    expect(api.list).toHaveBeenCalledTimes(1);
  });

  it("invalida la lista sin confundirla con una lista aún no cargada", async () => {
    const api = createApi();
    const client = createQueryClient();
    const options = productsListQueryOptions(api);
    await client.fetchQuery(options);
    await client.invalidateQueries({ queryKey: productQueryKeys.list() });
    expect(client.getQueryState(productQueryKeys.list())?.isInvalidated).toBe(
      true,
    );
  });
});
