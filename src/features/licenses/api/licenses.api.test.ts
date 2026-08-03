import type {
  AxiosAdapter,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { describe, expect, it, vi } from "vitest";
import { ApiClient } from "@lib/api/client";
import { createLicensesApi } from "./licenses.api";

const reply = (
  config: InternalAxiosRequestConfig,
  data: unknown,
  status = 200,
): AxiosResponse => ({ config, data, status, statusText: "", headers: {} });

describe("LicensesApi", () => {
  it("usa las rutas del handler y codifica sus identificadores", async () => {
    const adapter = vi
      .fn<AxiosAdapter>()
      .mockImplementation(async (config) => reply(config, { data: [] }));
    const api = createLicensesApi(
      new ApiClient({ baseUrl: "https://api.example.dev", adapter }),
    );
    await api.listActivations("license/a");
    await api.deactivateAll("license/a");
    await api.deleteAllActivations("license/a");
    expect(adapter.mock.calls.map(([config]) => config)).toMatchObject([
      { url: "/activations", params: { licenseID: "license/a" } },
      { url: "/licenses/license%2Fa/activations/deactivate", method: "patch" },
      { url: "/licenses/license%2Fa/activations", method: "delete" },
    ]);
  });

  it("envía el DTO de emisión con los nombres que espera el API", async () => {
    const adapter = vi
      .fn<AxiosAdapter>()
      .mockImplementation(async (config) =>
        reply(config, { data: { id: "l1" } }, 201),
      );
    const api = createLicensesApi(
      new ApiClient({ baseUrl: "https://api.example.dev", adapter }),
    );
    await api.create({
      productID: "p1",
      type: "SUBSCRIPTION",
      validationMode: "OFFLINE_SIGNED",
      expiresAt: "2027-01-01T00:00:00.000Z",
      maxActivations: 2,
    });
    expect(adapter.mock.calls[0][0]).toMatchObject({
      method: "post",
      data: JSON.stringify({
        productID: "p1",
        type: "SUBSCRIPTION",
        validationMode: "OFFLINE_SIGNED",
        expiresAt: "2027-01-01T00:00:00.000Z",
        maxActivations: 2,
      }),
    });
  });
});
