import { QueryClient } from "@tanstack/svelte-query";
import { describe, expect, it } from "vitest";
import {
  invalidateLicense,
  invalidateLicenses,
  removeLicenseCache,
} from "./cache";
import { licenseQueryKeys } from "./queries";

function createClient() {
  return new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
}

describe("cache de licencias", () => {
  it("invalida detalle, activaciones y lista después de una mutación", async () => {
    const client = createClient();
    client.setQueryData(licenseQueryKeys.list(), []);
    client.setQueryData(licenseQueryKeys.detail("l1"), { id: "l1" });
    client.setQueryData(licenseQueryKeys.activations("l1"), []);
    await invalidateLicenses(client);
    await invalidateLicense(client, "l1");
    expect(client.getQueryState(licenseQueryKeys.list())?.isInvalidated).toBe(
      true,
    );
    expect(
      client.getQueryState(licenseQueryKeys.detail("l1"))?.isInvalidated,
    ).toBe(true);
    expect(
      client.getQueryState(licenseQueryKeys.activations("l1"))?.isInvalidated,
    ).toBe(true);
  });

  it("elimina las entradas de detalle y activaciones tras borrar la licencia", () => {
    const client = createClient();
    client.setQueryData(licenseQueryKeys.detail("l1"), { id: "l1" });
    client.setQueryData(licenseQueryKeys.activations("l1"), []);
    removeLicenseCache(client, "l1");
    expect(client.getQueryData(licenseQueryKeys.detail("l1"))).toBeUndefined();
    expect(
      client.getQueryData(licenseQueryKeys.activations("l1")),
    ).toBeUndefined();
  });
});
