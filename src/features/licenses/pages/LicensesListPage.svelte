<script lang="ts">
  import { licensesListQueryOptions } from "@features/licenses/api/queries";
  import LicensesTable from "@features/licenses/components/LicensesTable.svelte";
  import { licenseErrorMessage } from "@features/licenses/messages";
  import { productsListQueryOptions } from "@features/products/api/queries";
  import { createQuery } from "@tanstack/svelte-query";

  interface Props {
    onNavigate: (route: string) => void;
  }

  let { onNavigate }: Props = $props();

  let search = $state("");

  const licensesQuery = createQuery(() => licensesListQueryOptions());
  const productsQuery = createQuery(() => productsListQueryOptions());

  const licenses = $derived(licensesQuery.data ?? []);
  const productNames = $derived(
    new Map(
      (productsQuery.data ?? []).map((product) => [product.id, product.name]),
    ),
  );
  const filtered = $derived(
    licenses.filter((license) => {
      const term = search.trim().toLowerCase();
      const product = productNames.get(license.productID)?.toLowerCase() ?? "";
      return (
        !term ||
        license.id.toLowerCase().includes(term) ||
        license.key.toLowerCase().includes(term) ||
        product.includes(term)
      );
    }),
  );
  const error = $derived(
    licensesQuery.isError
      ? licenseErrorMessage(licensesQuery.error, "cargar las licencias")
      : null,
  );
</script>

<svelte:head>
  <title>Licencias | Keylice</title>
</svelte:head>

<section class="mx-auto max-w-6xl">
  <div class="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
    <div>
      <p class="text-sm font-medium text-brand">Administración</p>
      <h1 class="mt-1 text-3xl font-semibold tracking-tight">Licencias</h1>
      <p class="mt-2 text-sm leading-6 text-muted">
        Emite y administra las licencias firmadas de tus productos.
      </p>
    </div>
    <button
      type="button"
      class="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark"
      onclick={() => onNavigate("/licenses/new")}
    >
      Emitir licencia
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
        placeholder="Buscar por producto, ID o clave"
        aria-label="Buscar licencias"
      />
      <p class="mt-3 text-sm text-muted sm:mt-0">
        {filtered.length}
        {filtered.length === 1 ? "licencia" : "licencias"}
      </p>
    </div>
    {#if licensesQuery.isPending}
      <div class="space-y-3 p-6" aria-label="Cargando licencias">
        <div class="h-16 animate-pulse rounded-xl bg-slate-100"></div>
        <div class="h-16 animate-pulse rounded-xl bg-slate-100"></div>
      </div>
    {:else if error}
      <div class="p-10 text-center">
        <h2 class="font-semibold">No pudimos cargar las licencias</h2>
        <p class="mt-2 text-sm text-muted" role="alert">{error}</p>
        <button
          type="button"
          class="mt-5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
          onclick={() => licensesQuery.refetch()}
        >
          Reintentar
        </button>
      </div>
    {:else if filtered.length}
      <LicensesTable
        licenses={filtered}
        {productNames}
        onSelect={(id) => onNavigate(`/licenses/${id}`)}
      />
    {:else}
      <div class="p-12 text-center">
        <h2 class="font-semibold">
          {licenses.length
            ? "No encontramos licencias"
            : "Aún no hay licencias"}
        </h2>
        <p class="mt-2 text-sm text-muted">
          {licenses.length
            ? "Prueba con otro término de búsqueda."
            : "Emite la primera licencia para comenzar."}
        </p>
        {#if !licenses.length}
          <button
            type="button"
            class="mt-5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
            onclick={() => onNavigate("/licenses/new")}
          >
            Emitir licencia
          </button>
        {/if}
      </div>
    {/if}
  </div>
</section>
