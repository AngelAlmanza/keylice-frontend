import type { QueryClient } from "@tanstack/svelte-query";
import { licenseQueryKeys } from "./queries";

export async function invalidateLicenses(
  queryClient: QueryClient,
): Promise<void> {
  await queryClient.invalidateQueries({ queryKey: licenseQueryKeys.list() });
}

export async function invalidateLicense(
  queryClient: QueryClient,
  id: string,
): Promise<void> {
  await queryClient.invalidateQueries({
    queryKey: licenseQueryKeys.detail(id),
  });
  await queryClient.invalidateQueries({
    queryKey: licenseQueryKeys.activations(id),
  });
}

export function removeLicenseCache(queryClient: QueryClient, id: string): void {
  queryClient.removeQueries({ queryKey: licenseQueryKeys.detail(id) });
  queryClient.removeQueries({ queryKey: licenseQueryKeys.activations(id) });
}
