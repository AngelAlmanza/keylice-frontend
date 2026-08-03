import { ApiClient } from "@lib/api/client";
import { readConfig } from "@lib/config/env";
import type {
  Activation,
  BulkActivationsResult,
  CreateLicenseInput,
  License,
  UpdateLicenseInput,
} from "@lib/types/licenses";

export interface LicensesApi {
  list(signal?: AbortSignal): Promise<License[]>;
  get(id: string, signal?: AbortSignal): Promise<License>;
  create(input: CreateLicenseInput): Promise<License>;
  update(id: string, input: UpdateLicenseInput): Promise<License>;
  remove(id: string): Promise<void>;
  listActivations(
    licenseID: string,
    signal?: AbortSignal,
  ): Promise<Activation[]>;
  deactivate(activationID: string): Promise<void>;
  deactivateAll(licenseID: string): Promise<BulkActivationsResult>;
  deleteAllActivations(licenseID: string): Promise<BulkActivationsResult>;
}

const pathID = (id: string) => encodeURIComponent(id);

export function createLicensesApi(client: ApiClient): LicensesApi {
  return {
    list: (signal) => client.request<License[]>("/licenses", { signal }),
    get: (id, signal) =>
      client.request<License>(`/licenses/${pathID(id)}`, { signal }),
    create: (input) =>
      client.request<License>("/licenses", { method: "POST", body: input }),
    update: (id, input) =>
      client.request<License>(`/licenses/${pathID(id)}`, {
        method: "PATCH",
        body: input,
      }),
    remove: (id) =>
      client.request<void>(`/licenses/${pathID(id)}`, { method: "DELETE" }),
    listActivations: (licenseID, signal) =>
      client.request<Activation[]>("/activations", {
        query: { licenseID },
        signal,
      }),
    deactivate: (activationID) =>
      client.request<void>(`/activations/${pathID(activationID)}`, {
        method: "DELETE",
      }),
    deactivateAll: (licenseID) =>
      client.request<BulkActivationsResult>(
        `/licenses/${pathID(licenseID)}/activations/deactivate`,
        { method: "PATCH" },
      ),
    deleteAllActivations: (licenseID) =>
      client.request<BulkActivationsResult>(
        `/licenses/${pathID(licenseID)}/activations`,
        { method: "DELETE" },
      ),
  };
}

let defaultApi: LicensesApi | undefined;

function getDefaultApi(): LicensesApi {
  if (!defaultApi) {
    const config = readConfig();
    defaultApi = createLicensesApi(
      new ApiClient({
        baseUrl: config.apiBaseUrl,
        timeoutMs: config.apiTimeoutMs,
      }),
    );
  }
  return defaultApi;
}

export const licensesApi: LicensesApi = {
  list: (signal) => getDefaultApi().list(signal),
  get: (id, signal) => getDefaultApi().get(id, signal),
  create: (input) => getDefaultApi().create(input),
  update: (id, input) => getDefaultApi().update(id, input),
  remove: (id) => getDefaultApi().remove(id),
  listActivations: (licenseID, signal) =>
    getDefaultApi().listActivations(licenseID, signal),
  deactivate: (activationID) => getDefaultApi().deactivate(activationID),
  deactivateAll: (licenseID) => getDefaultApi().deactivateAll(licenseID),
  deleteAllActivations: (licenseID) =>
    getDefaultApi().deleteAllActivations(licenseID),
};
