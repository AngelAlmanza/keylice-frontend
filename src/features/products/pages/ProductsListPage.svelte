<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query";
  import ProductsTable from "@features/products/components/ProductsTable.svelte";
  import { productErrorMessage } from "@features/products/messages";
  import { productsListQueryOptions } from "@features/products/api/queries";

  interface Props {
    onNavigate: (route: string) => void;
  }

  let { onNavigate }: Props = $props();
  let search = $state("");

  const productsQuery = createQuery(() => productsListQueryOptions());

  const products = $derived(productsQuery.data ?? []);
  const error = $derived(
    productsQuery.isError
      ? productErrorMessage(productsQuery.error, "cargar los productos")
      : null,
  );

  const filteredProducts = $derived(
    products.filter((product) => {
      const query = search.trim().toLowerCase();
      return (
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.code.toLowerCase().includes(query)
      );
    }),
  );
</script>

<svelte:head>
  <title>Productos | Keylice</title>
</svelte:head>

<section class="mx-auto max-w-6xl">
  <div class="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
    <div>
      <p class="text-sm font-medium text-brand">Administración</p>
      <h1 class="mt-1 text-3xl font-semibold tracking-tight">Productos</h1>
      <p class="mt-2 text-sm leading-6 text-muted">
        Gestiona los productos que podrán emitir licencias.
      </p>
    </div>
    <button
      type="button"
      class="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark"
      onclick={() => onNavigate("/products/new")}
    >
      Nuevo producto
    </button>
  </div>

  <div
    class="mt-8 rounded-2xl border border-line bg-white shadow-[0_12px_34px_rgba(26,45,77,0.05)]"
  >
    <div
      class="border-b border-line p-4 sm:flex sm:items-center sm:justify-between sm:px-6"
    >
      <input
        class="w-full max-w-md rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
        type="search"
        bind:value={search}
        placeholder="Buscar por nombre o código"
        aria-label="Buscar productos"
      />
      <p class="mt-3 text-sm text-muted sm:mt-0">
        {filteredProducts.length}
        {filteredProducts.length === 1 ? "producto" : "productos"}
      </p>
    </div>
    {#if productsQuery.isPending}
      <div class="space-y-3 p-6" aria-label="Cargando productos">
        <div class="h-16 animate-pulse rounded-xl bg-slate-100"></div>
        <div class="h-16 animate-pulse rounded-xl bg-slate-100"></div>
        <div class="h-16 animate-pulse rounded-xl bg-slate-100"></div>
      </div>
    {:else if error}
      <div class="p-10 text-center">
        <h2 class="font-semibold">No pudimos cargar los productos</h2>
        <p class="mt-2 text-sm text-muted" role="alert">{error}</p>
        <button
          type="button"
          class="mt-5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
          onclick={() => productsQuery.refetch()}
        >
          Reintentar
        </button>
      </div>
    {:else if filteredProducts.length}
      <ProductsTable
        products={filteredProducts}
        onSelect={(id) => onNavigate(`/products/${id}`)}
      />
    {:else}
      <div class="p-12 text-center">
        <h2 class="font-semibold">
          {products.length
            ? "No encontramos productos"
            : "Aún no hay productos"}
        </h2>
        <p class="mt-2 text-sm text-muted">
          {products.length
            ? "Prueba con otro nombre o código."
            : "Crea el primer producto para comenzar a emitir licencias."}
        </p>
        {#if !products.length}
          <button
            type="button"
            class="mt-5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
            onclick={() => onNavigate("/products/new")}
          >
            Nuevo producto
          </button>
        {/if}
      </div>
    {/if}
  </div>
</section>
