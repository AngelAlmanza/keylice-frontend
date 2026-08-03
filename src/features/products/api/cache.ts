import type { QueryClient } from "@tanstack/svelte-query";
import type { Product, ProductWithLicenses } from "@lib/types/products";
import { productQueryKeys } from "./queries";

export function updateProductDetailCache(
  queryClient: QueryClient,
  product: Product,
): void {
  queryClient.setQueryData<ProductWithLicenses>(
    productQueryKeys.withLicenses(product.id),
    (current) => (current ? { ...current, product } : current),
  );
}

export function removeProductDetailCache(
  queryClient: QueryClient,
  productID: string,
): void {
  queryClient.removeQueries({
    queryKey: productQueryKeys.withLicenses(productID),
  });
}

export async function invalidateProductsList(
  queryClient: QueryClient,
): Promise<void> {
  await queryClient.invalidateQueries({ queryKey: productQueryKeys.list() });
}

export async function invalidateProductWithLicenses(
  queryClient: QueryClient,
  productID: string,
): Promise<void> {
  await queryClient.invalidateQueries({
    queryKey: productQueryKeys.withLicenses(productID),
  });
}
