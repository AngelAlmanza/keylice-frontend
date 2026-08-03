import { createMutation, useQueryClient } from "@tanstack/svelte-query";
import type {
  CreateLicenseInput,
  License,
  UpdateLicenseInput,
} from "@lib/types/licenses";
import {
  invalidateLicense,
  invalidateLicenses,
  removeLicenseCache,
} from "./cache";
import { invalidateProductWithLicenses } from "@features/products/api/cache";
import { licensesApi } from "./licenses.api";

export function useLicenseMutations() {
  const queryClient = useQueryClient();

  const create = createMutation<License, Error, CreateLicenseInput>(() => ({
    mutationFn: licensesApi.create,
  }));

  const update = createMutation<
    License,
    Error,
    { id: string; input: UpdateLicenseInput }
  >(() => ({ mutationFn: ({ id, input }) => licensesApi.update(id, input) }));
  const remove = createMutation<void, Error, { id: string; productID: string }>(
    () => ({ mutationFn: ({ id }) => licensesApi.remove(id) }),
  );

  const deactivate = createMutation<
    void,
    Error,
    { licenseID: string; activationID: string }
  >(() => ({
    mutationFn: ({ activationID }) => licensesApi.deactivate(activationID),
  }));

  const deactivateAll = createMutation<void, Error, string>(() => ({
    mutationFn: async (id) => {
      await licensesApi.deactivateAll(id);
    },
  }));

  const deleteAllActivations = createMutation<void, Error, string>(() => ({
    mutationFn: async (id) => {
      await licensesApi.deleteAllActivations(id);
    },
  }));

  return {
    create: async (input: CreateLicenseInput) => {
      const result = await create.mutateAsync(input);
      await invalidateLicenses(queryClient);
      await invalidateProductWithLicenses(queryClient, result.productID);
      return result;
    },
    update: async (id: string, input: UpdateLicenseInput) => {
      const result = await update.mutateAsync({ id, input });
      await invalidateLicenses(queryClient);
      await invalidateLicense(queryClient, id);
      await invalidateProductWithLicenses(queryClient, result.productID);
      return result;
    },
    remove: async (id: string, productID: string) => {
      await remove.mutateAsync({ id, productID });
      removeLicenseCache(queryClient, id);
      await invalidateLicenses(queryClient);
      await invalidateProductWithLicenses(queryClient, productID);
    },
    deactivate: async (licenseID: string, activationID: string) => {
      await deactivate.mutateAsync({ licenseID, activationID });
      await invalidateLicense(queryClient, licenseID);
    },
    deactivateAll: async (id: string) => {
      await deactivateAll.mutateAsync(id);
      await invalidateLicense(queryClient, id);
    },
    deleteAllActivations: async (id: string) => {
      await deleteAllActivations.mutateAsync(id);
      await invalidateLicense(queryClient, id);
    },
    get isCreating() {
      return create.isPending;
    },
    get isUpdating() {
      return update.isPending;
    },
    get isDeleting() {
      return remove.isPending;
    },
    get isChangingActivations() {
      return (
        deactivate.isPending ||
        deactivateAll.isPending ||
        deleteAllActivations.isPending
      );
    },
  };
}
