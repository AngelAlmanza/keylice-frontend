import { QueryClient } from "@tanstack/svelte-query";
import { describe, expect, it } from "vitest";
import type { Product, ProductWithLicenses } from "@lib/types/products";
import {
  invalidateProductsList,
  invalidateProductWithLicenses,
  removeProductDetailCache,
  updateProductDetailCache,
} from "./cache";
import { productQueryKeys } from "./queries";

const original: Product = {
  id: "product-1",
  name: "Original",
  code: "original",
  description: "",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};
const updated: Product = {
  ...original,
  name: "Actualizado",
  updatedAt: "2026-02-01T00:00:00Z",
};
function createClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
}

describe("cache de productos", () => {
  it("actualiza el producto del detalle sin perder sus licencias cacheadas", () => {
    const client = createClient();
    client.setQueryData(productQueryKeys.withLicenses(original.id), {
      product: original,
      licenses: [],
    });
    updateProductDetailCache(client, updated);
    expect(
      client.getQueryData<ProductWithLicenses>(
        productQueryKeys.withLicenses(original.id),
      ),
    ).toEqual({ product: updated, licenses: [] });
  });

  it("invalida la lista y elimina el detalle tras una mutación destructiva", async () => {
    const client = createClient();
    client.setQueryData(productQueryKeys.list(), [original]);
    client.setQueryData(productQueryKeys.withLicenses(original.id), {
      product: original,
      licenses: [],
    });
    await invalidateProductsList(client);
    removeProductDetailCache(client, original.id);
    expect(client.getQueryState(productQueryKeys.list())?.isInvalidated).toBe(
      true,
    );
    expect(
      client.getQueryData(productQueryKeys.withLicenses(original.id)),
    ).toBeUndefined();
  });

  it("invalida el detalle asociado cuando cambia una licencia del producto", async () => {
    const client = createClient();
    client.setQueryData(productQueryKeys.withLicenses(original.id), {
      product: original,
      licenses: [],
    });

    await invalidateProductWithLicenses(client, original.id);

    expect(
      client.getQueryState(productQueryKeys.withLicenses(original.id))
        ?.isInvalidated,
    ).toBe(true);
  });
});
