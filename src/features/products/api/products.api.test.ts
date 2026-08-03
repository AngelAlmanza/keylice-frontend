import type {
  AxiosAdapter,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { describe, expect, it, vi } from "vitest";
import { ApiClient } from "@lib/api/client";
import { createProductsApi } from "./products.api";

const reply = (
  config: InternalAxiosRequestConfig,
  data: unknown,
  status = 200,
): AxiosResponse => ({ config, data, status, statusText: "", headers: {} });

describe("ProductsApi", () => {
  it("usa las rutas del handler y codifica IDs en la ruta", async () => {
    const adapter = vi
      .fn<AxiosAdapter>()
      .mockImplementation(async (config) =>
        reply(config, { data: { product: { id: "a/b" }, licenses: [] } }),
      );
    const api = createProductsApi(
      new ApiClient({ baseUrl: "https://api.example.dev/dev", adapter }),
    );
    await api.getWithLicenses("a/b");
    expect(adapter.mock.calls[0][0]).toMatchObject({
      baseURL: "https://api.example.dev/dev",
      url: "/products/a%2Fb/licenses",
    });
  });

  it("envía el DTO de creación como JSON", async () => {
    const adapter = vi
      .fn<AxiosAdapter>()
      .mockImplementation(async (config) =>
        reply(config, { data: { id: "p1" } }, 201),
      );
    const api = createProductsApi(
      new ApiClient({ baseUrl: "https://api.example.dev", adapter }),
    );
    await api.create({
      name: "Keylice POS",
      code: "keylice-pos",
      description: "",
    });
    expect(adapter.mock.calls[0][0]).toMatchObject({
      method: "post",
      data: '{"name":"Keylice POS","code":"keylice-pos","description":""}',
      headers: expect.objectContaining({ "Content-Type": "application/json" }),
    });
  });
});
