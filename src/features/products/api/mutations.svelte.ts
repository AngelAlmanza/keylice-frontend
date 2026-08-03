import { createMutation, useQueryClient } from "@tanstack/svelte-query";
import type { Product, ProductInput } from "@lib/types/products";
import { productsApi } from "./products.api";
import {
  invalidateProductsList,
  removeProductDetailCache,
  updateProductDetailCache,
} from "./cache";

interface UpdateProductVariables {
  id: string;
  input: ProductInput;
}

export function useProductMutations() {
  const queryClient = useQueryClient();
  const createProductMutation = createMutation<Product, Error, ProductInput>(
    () => ({ mutationFn: (input) => productsApi.create(input) }),
  );
  const updateMutation = createMutation<Product, Error, UpdateProductVariables>(
    () => ({ mutationFn: ({ id, input }) => productsApi.update(id, input) }),
  );
  const deleteMutation = createMutation<void, Error, string>(() => ({
    mutationFn: (id) => productsApi.remove(id),
  }));

  return {
    create: async (input: ProductInput): Promise<Product> => {
      const product = await createProductMutation.mutateAsync(input);
      await invalidateProductsList(queryClient);
      return product;
    },
    update: async (id: string, input: ProductInput): Promise<Product> => {
      const product = await updateMutation.mutateAsync({ id, input });
      updateProductDetailCache(queryClient, product);
      await invalidateProductsList(queryClient);
      return product;
    },
    remove: async (id: string): Promise<void> => {
      await deleteMutation.mutateAsync(id);
      removeProductDetailCache(queryClient, id);
      await invalidateProductsList(queryClient);
    },
    get isCreating(): boolean {
      return createProductMutation.isPending;
    },
    get isUpdating(): boolean {
      return updateMutation.isPending;
    },
    get isDeleting(): boolean {
      return deleteMutation.isPending;
    },
  };
}
