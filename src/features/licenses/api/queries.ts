import {
  queryOptions,
  type UndefinedInitialDataOptions,
} from "@tanstack/svelte-query";
import type { Activation, License } from "@lib/types/licenses";
import { licensesApi, type LicensesApi } from "./licenses.api";

export function sortActivationsByLastValidation(
  activations: Activation[],
): Activation[] {
  return [...activations].sort(
    (left, right) =>
      Date.parse(right.lastValidationAt) - Date.parse(left.lastValidationAt),
  );
}

export const licenseQueryKeys = {
  all: ["licenses"] as const,
  list: () => ["licenses", "list"] as const,
  detail: (id: string) => ["licenses", "detail", id] as const,
  activations: (id: string) => ["licenses", "activations", id] as const,
};

type LicensesListOptions = UndefinedInitialDataOptions<
  License[],
  Error,
  License[],
  ReturnType<typeof licenseQueryKeys.list>
>;
type LicenseDetailOptions = UndefinedInitialDataOptions<
  License,
  Error,
  License,
  ReturnType<typeof licenseQueryKeys.detail>
>;
type LicenseActivationsOptions = UndefinedInitialDataOptions<
  Activation[],
  Error,
  Activation[],
  ReturnType<typeof licenseQueryKeys.activations>
>;

export function licensesListQueryOptions(
  api: LicensesApi = licensesApi,
): LicensesListOptions {
  return queryOptions({
    queryKey: licenseQueryKeys.list(),
    queryFn: ({ signal }) => api.list(signal),
  });
}

export function licenseDetailQueryOptions(
  id: string,
  api: LicensesApi = licensesApi,
): LicenseDetailOptions {
  return queryOptions({
    queryKey: licenseQueryKeys.detail(id),
    queryFn: ({ signal }) => api.get(id, signal),
  });
}

export function licenseActivationsQueryOptions(
  id: string,
  api: LicensesApi = licensesApi,
): LicenseActivationsOptions {
  return queryOptions({
    queryKey: licenseQueryKeys.activations(id),
    queryFn: ({ signal }) => api.listActivations(id, signal),
	select: sortActivationsByLastValidation,
  });
}
