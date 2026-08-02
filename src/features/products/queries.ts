import { queryOptions } from '@tanstack/svelte-query'
import { productsApi, type ProductsApi } from '../../lib/api/products.api'

export const productQueryKeys = {
  all: ['products'] as const,
  list: () => ['products', 'list'] as const,
  withLicenses: (id: string) => ['products', 'with-licenses', id] as const,
}

export function productsListQueryOptions(api: ProductsApi = productsApi) {
  return queryOptions({
    queryKey: productQueryKeys.list(),
    queryFn: ({ signal }) => api.list(signal),
  })
}

export function productWithLicensesQueryOptions(id: string, api: ProductsApi = productsApi) {
  return queryOptions({
    queryKey: productQueryKeys.withLicenses(id),
    queryFn: ({ signal }) => api.getWithLicenses(id, signal),
  })
}
