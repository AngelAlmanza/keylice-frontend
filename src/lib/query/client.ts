import { QueryClient } from '@tanstack/svelte-query'

// El caché vive sólo en memoria durante la sesión de la SPA. Las mutaciones
// invalidan explícitamente sus recursos relacionados; no hay polling ni
// reintentos adicionales al único reintento de red del cliente Axios.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      gcTime: Infinity,
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
})
