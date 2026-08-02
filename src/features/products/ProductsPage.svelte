<script lang="ts">
  import {
    createMutation,
    createQuery,
    useQueryClient,
  } from "@tanstack/svelte-query";
  import { ApiError } from "../../lib/api/client";
  import { productsApi } from "../../lib/api/products.api";
  import type {
    Product,
    ProductInput,
    ProductWithLicenses,
  } from "../../lib/types/products";
  import ProductForm from "./ProductForm.svelte";
  import {
    productQueryKeys,
    productsListQueryOptions,
    productWithLicensesQueryOptions,
  } from "./queries";

  interface Props {
    route: string;
    onNavigate: (route: string) => void;
    onLogout: () => void;
  }

  interface UpdateProductVariables {
    id: string;
    input: ProductInput;
  }

  let { route, onNavigate, onLogout }: Props = $props();
  const queryClient = useQueryClient();
  let search = $state("");
  let submitError = $state<string | null>(null);
  let toast = $state<string | null>(null);
  let productToDelete = $state<Product | null>(null);
  let deleteConfirmation = $state("");
  let deleteError = $state<string | null>(null);

  function productIdFromRoute(): string | undefined {
    return route.startsWith("/products/") && route !== "/products/new"
      ? route.split("/")[2]
      : undefined;
  }

  const productId = $derived(productIdFromRoute());
  const productsQuery = createQuery(() => ({
    ...productsListQueryOptions(),
    enabled: route === "/products",
  }));
  const detailQuery = createQuery(() => {
    const id = productId;
    return id
      ? productWithLicensesQueryOptions(id)
      : { queryKey: productQueryKeys.withLicenses("inactive"), enabled: false };
  });
  const createProductMutation = createMutation<Product, Error, ProductInput>(
    () => ({
      mutationFn: (input) => productsApi.create(input),
    }),
  );
  const updateProductMutation = createMutation<
    Product,
    Error,
    UpdateProductVariables
  >(() => ({
    mutationFn: ({ id, input }) => productsApi.update(id, input),
  }));
  const deleteProductMutation = createMutation<void, Error, string>(() => ({
    mutationFn: (id) => productsApi.remove(id),
  }));

  const products = $derived(productsQuery.data ?? []);
  const detail = $derived(detailQuery.data ?? null);
  const loading = $derived(
    route === "/products"
      ? productsQuery.isPending
      : Boolean(productId) && detailQuery.isPending,
  );
  const error = $derived(
    route === "/products" && productsQuery.isError
      ? messageFor(productsQuery.error, "cargar los productos")
      : productId && detailQuery.isError
        ? messageFor(detailQuery.error, "cargar el producto")
        : null,
  );
  const saving = $derived(
    createProductMutation.isPending || updateProductMutation.isPending,
  );
  const deleting = $derived(deleteProductMutation.isPending);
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

  function formatDate(value: string): string {
    return new Intl.DateTimeFormat("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  }

  function showToast(message: string): void {
    toast = message;
    window.setTimeout(() => {
      if (toast === message) toast = null;
    }, 3_200);
  }

  function messageFor(error: unknown, action: string): string {
    if (error instanceof ApiError) {
      if (error.code === "PRODUCT_HAS_LICENSES")
        return "No se puede completar la acción porque el producto tiene licencias asociadas.";
      if (error.code === "PRODUCT_NOT_FOUND")
        return "El producto ya no existe o no está disponible.";
      if (error.code === "VALIDATION_ERROR")
        return "Revisa los campos e inténtalo de nuevo.";
      return error.message;
    }
    return `No fue posible ${action}. Inténtalo de nuevo.`;
  }

  function reloadCurrent(): void {
    if (productId) void detailQuery.refetch();
    else void productsQuery.refetch();
  }

  async function createProduct(input: ProductInput): Promise<void> {
    submitError = null;
    try {
      const product = await createProductMutation.mutateAsync(input);
      await queryClient.invalidateQueries({
        queryKey: productQueryKeys.list(),
      });
      showToast("Producto creado correctamente.");
      onNavigate(`/products/${product.id}`);
    } catch (caught) {
      submitError = messageFor(caught, "crear el producto");
    }
  }

  async function updateProduct(input: ProductInput): Promise<void> {
    if (!detail) return;
    submitError = null;
    try {
      const updated = await updateProductMutation.mutateAsync({
        id: detail.product.id,
        input,
      });
      queryClient.setQueryData<ProductWithLicenses>(
        productQueryKeys.withLicenses(updated.id),
        (current) => (current ? { ...current, product: updated } : current),
      );
      await queryClient.invalidateQueries({
        queryKey: productQueryKeys.list(),
      });
      showToast("Cambios guardados correctamente.");
    } catch (caught) {
      submitError = messageFor(caught, "guardar los cambios");
    }
  }

  function openDelete(product: Product): void {
    productToDelete = product;
    deleteConfirmation = "";
    deleteError = null;
  }

  async function confirmDelete(): Promise<void> {
    const product = productToDelete;
    if (!product || deleteConfirmation !== product.name) return;
    deleteError = null;
    try {
      await deleteProductMutation.mutateAsync(product.id);
      queryClient.removeQueries({
        queryKey: productQueryKeys.withLicenses(product.id),
      });
      await queryClient.invalidateQueries({
        queryKey: productQueryKeys.list(),
      });
      productToDelete = null;
      showToast("Producto eliminado correctamente.");
      onNavigate("/products");
    } catch (caught) {
      deleteError = messageFor(caught, "eliminar el producto");
    }
  }
</script>

<svelte:head>
  <title>Productos | Keylice</title>
</svelte:head>

<div class="min-h-svh bg-canvas text-ink">
  <header
    class="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur"
  >
    <div
      class="mx-auto flex h-16 max-w-360 items-center justify-between px-4 sm:px-6 lg:px-8"
    >
      <button
        type="button"
        class="flex items-center gap-3 text-lg font-semibold tracking-tight"
        onclick={() => onNavigate("/")}
      >
        <span
          class="grid size-9 place-items-center rounded-xl bg-brand text-xl font-bold text-white"
        >
          K
        </span>
        Keylice
      </button>
      <button
        type="button"
        class="text-sm font-medium text-muted hover:text-ink"
        onclick={onLogout}
      >
        Cerrar sesión
      </button>
    </div>
  </header>

  <div class="mx-auto flex max-w-360">
    <aside
      class="sticky top-16 hidden h-[calc(100svh-4rem)] w-60 shrink-0 border-r border-line bg-white px-4 py-6 lg:block"
    >
      <p class="px-3 text-xs font-semibold tracking-wider text-muted uppercase">
        Administración
      </p>
      <nav class="mt-3 space-y-1" aria-label="Navegación principal">
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-lg bg-blue-50 px-3 py-2.5 text-left text-sm font-semibold text-brand"
          onclick={() => onNavigate("/products")}
        >
          Productos
        </button>
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-muted transition hover:bg-slate-50 hover:text-ink"
          onclick={() => onNavigate("/licenses")}
        >
          Licencias
        </button>
      </nav>
    </aside>

    <main class="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
      {#if route === "/products"}
        <section class="mx-auto max-w-6xl">
          <div
            class="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
          >
            <div>
              <p class="text-sm font-medium text-brand">Administración</p>
              <h1 class="mt-1 text-3xl font-semibold tracking-tight">
                Productos
              </h1>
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
            {#if loading}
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
                  onclick={reloadCurrent}
                >
                  Reintentar
                </button>
              </div>
            {:else if filteredProducts.length > 0}
              <div class="hidden md:block">
                <table class="w-full text-left">
                  <thead
                    class="border-b border-line bg-slate-50/60 text-xs font-semibold tracking-wide text-muted uppercase"
                  >
                    <tr>
                      <th class="px-6 py-3.5">Producto</th>
                      <th class="px-6 py-3.5">Código</th>
                      <th class="px-6 py-3.5">Actualizado</th>
                      <th class="px-6 py-3.5">
                        <span class="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-line">
                    {#each filteredProducts as product (product.id)}
                      <tr class="hover:bg-slate-50/70">
                        <td class="px-6 py-4">
                          <button
                            type="button"
                            class="text-left font-semibold hover:text-brand"
                            onclick={() =>
                              onNavigate(`/products/${product.id}`)}
                          >
                            {product.name}
                          </button>
                          <p class="mt-1 max-w-sm truncate text-sm text-muted">
                            {product.description || "Sin descripción"}
                          </p>
                        </td>
                        <td class="px-6 py-4">
                          <code
                            class="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700"
                          >
                            {product.code}
                          </code>
                        </td>
                        <td class="px-6 py-4 text-sm text-muted">
                          <time datetime={product.updatedAt}>
                            {formatDate(product.updatedAt)}
                          </time>
                        </td>
                        <td class="px-6 py-4 text-right">
                          <button
                            type="button"
                            class="rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-blue-50"
                            onclick={() =>
                              onNavigate(`/products/${product.id}`)}
                          >
                            Ver detalle
                          </button>
                        </td>
                      </tr>
                    {/each}
                  </tbody>
                </table>
              </div>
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
      {:else if route === "/products/new"}
        <section class="mx-auto max-w-2xl">
          <button
            type="button"
            class="text-sm font-semibold text-muted hover:text-ink"
            onclick={() => onNavigate("/products")}
          >
            ← Volver a productos
          </button>
          <div
            class="mt-6 rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)] sm:p-8"
          >
            <p class="text-sm font-medium text-brand">Nuevo producto</p>
            <h1 class="mt-1 text-3xl font-semibold tracking-tight">
              Crea un producto
            </h1>
            <p class="mt-3 text-sm leading-6 text-muted">
              Define la información base para comenzar a emitir licencias.
            </p>
            <div class="mt-8">
              <ProductForm
                submitLabel="Crear producto"
                isSubmitting={saving}
                {submitError}
                onCancel={() => onNavigate("/products")}
                onSubmit={createProduct}
              />
            </div>
          </div>
        </section>
      {:else if loading}
        <section
          class="mx-auto max-w-5xl space-y-5"
          aria-label="Cargando producto"
        >
          <div class="h-10 w-48 animate-pulse rounded bg-slate-100"></div>
          <div class="h-96 animate-pulse rounded-2xl bg-slate-100"></div>
        </section>
      {:else if error}
        <section
          class="mx-auto max-w-xl rounded-2xl border border-line bg-white p-8 text-center"
        >
          <h1 class="text-xl font-semibold">No pudimos cargar el producto</h1>
          <p class="mt-2 text-sm text-muted" role="alert">{error}</p>
          <button
            type="button"
            class="mt-6 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
            onclick={reloadCurrent}>Reintentar</button
          >
        </section>
      {:else if detail}
        {@const product = detail.product}
        <section class="mx-auto max-w-5xl">
          <button
            type="button"
            class="text-sm font-semibold text-muted hover:text-ink"
            onclick={() => onNavigate("/products")}
          >
            ← Volver a productos
          </button>
          <div
            class="mt-6 flex flex-col justify-between gap-5 border-b border-line pb-6 sm:flex-row sm:items-start"
          >
            <div>
              <p class="text-sm font-medium text-brand">Producto</p>
              <h1 class="mt-1 text-3xl font-semibold tracking-tight">
                {product.name}
              </h1>
              <div class="mt-3 flex gap-3">
                <code
                  class="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700"
                >
                  {product.code}
                </code>
                <span class="text-sm text-muted">
                  Creado el {formatDate(product.createdAt)}
                </span>
              </div>
            </div>
          </div>
          <div class="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div class="space-y-6">
              <section
                class="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)] sm:p-8"
              >
                <h2 class="text-lg font-semibold">Información del producto</h2>
                <p class="mt-1 text-sm text-muted">
                  Los cambios se guardan directamente en el API.
                </p>
                {#if detail.licenses.length > 0}
                  <div
                    class="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
                  >
                    <strong>El código está protegido.</strong> El API no permite
                    cambiarlo mientras existan licencias asociadas.
                  </div>
                {/if}
                <div class="mt-7">
                  <ProductForm
                    {product}
                    isCodeLocked={detail.licenses.length > 0}
                    submitLabel="Guardar cambios"
                    isSubmitting={saving}
                    {submitError}
                    onCancel={() => onNavigate("/products")}
                    onSubmit={updateProduct}
                  />
                </div>
              </section>
              <section
                class="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)]"
              >
                <div class="flex items-start justify-between gap-4">
                  <div>
                    <h2 class="text-lg font-semibold">Licencias asociadas</h2>
                    <p class="mt-1 text-sm text-muted">
                      Las licencias se consultan bajo demanda desde el API.
                    </p>
                  </div>
                  <span
                    class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600"
                  >
                    {detail.licenses.length}
                  </span>
                </div>
                {#if detail.licenses.length}
                  <ul
                    class="mt-5 divide-y divide-line rounded-xl border border-line"
                  >
                    {#each detail.licenses as license (license.id)}
                      <li class="flex items-center justify-between gap-4 p-4">
                        <div>
                          <p class="font-mono text-xs text-ink">{license.id}</p>
                          <p class="mt-1 text-sm text-muted">
                            {license.type} · {license.validationMode}
                          </p>
                        </div>
                        <span class="text-sm font-medium">
                          Rev. {license.revision}
                        </span>
                      </li>
                    {/each}
                  </ul>
                {:else}
                  <div
                    class="mt-5 rounded-xl border border-dashed border-line bg-slate-50 p-5 text-sm text-muted"
                  >
                    Este producto todavía no tiene licencias.
                  </div>
                {/if}
              </section>
            </div>
            <aside class="space-y-6">
              <section class="rounded-2xl border border-line bg-white p-5">
                <h2 class="text-sm font-semibold">Resumen</h2>
                <dl class="mt-4 space-y-4 text-sm">
                  <div>
                    <dt class="text-muted">Licencias asociadas</dt>
                    <dd class="mt-1 font-semibold">{detail.licenses.length}</dd>
                  </div>
                  <div>
                    <dt class="text-muted">Última actualización</dt>
                    <dd class="mt-1 font-medium">
                      {formatDate(product.updatedAt)}
                    </dd>
                  </div>
                  <div>
                    <dt class="text-muted">Identificador</dt>
                    <dd class="mt-1 break-all font-mono text-xs">
                      {product.id}
                    </dd>
                  </div>
                </dl>
              </section>
              <section
                class="rounded-2xl border border-rose-200 bg-rose-50/40 p-5"
              >
                <h2 class="text-sm font-semibold text-rose-900">
                  Zona de peligro
                </h2>
                {#if detail.licenses.length}
                  <p class="mt-2 text-sm text-rose-800">
                    No se puede eliminar este producto porque tiene licencias
                    asociadas.
                  </p>
                  <button
                    type="button"
                    class="mt-4 w-full cursor-not-allowed rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-sm font-semibold text-rose-300"
                    disabled
                  >
                    Eliminar producto
                  </button>
                {:else}
                  <p class="mt-2 text-sm text-rose-800">
                    Esta acción eliminará el producto de forma permanente.
                  </p>
                  <button
                    type="button"
                    class="mt-4 w-full rounded-xl border border-rose-300 bg-white px-3 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                    onclick={() => openDelete(product)}
                  >
                    Eliminar producto
                  </button>
                {/if}
              </section>
            </aside>
          </div>
        </section>
      {:else}
        <section
          class="mx-auto max-w-xl rounded-2xl border border-line bg-white p-8 text-center"
        >
          <h1 class="text-xl font-semibold">Producto no encontrado</h1>
          <button
            type="button"
            class="mt-6 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
            onclick={() => onNavigate("/products")}
          >
            Volver a productos
          </button>
        </section>
      {/if}
    </main>
  </div>

  {#if toast}
    <div
      class="fixed right-4 bottom-4 z-30 max-w-sm rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg"
      role="status"
    >
      {toast}
    </div>
  {/if}
  {#if productToDelete}
    <div
      class="fixed inset-0 z-40 grid place-items-center bg-slate-950/35 p-4"
      role="presentation"
    >
      <div
        class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-product-title"
      >
        <h2 id="delete-product-title" class="text-xl font-semibold">
          Eliminar {productToDelete.name}
        </h2>
        <p class="mt-2 text-sm leading-6 text-muted">
          Esta acción no se puede deshacer. Confirma escribiendo el nombre
          exacto del producto.
        </p>
        <label class="mt-5 block text-sm font-medium" for="delete-confirmation">
          Escribe <strong>{productToDelete.name}</strong>
        </label>
        <input
          id="delete-confirmation"
          class="mt-2 w-full rounded-xl border border-line px-3.5 py-3 text-sm"
          bind:value={deleteConfirmation}
          autocomplete="off"
        />
        {#if deleteError}
          <p class="mt-3 text-sm text-rose-700" role="alert">
            {deleteError}
          </p>
        {/if}
        <div
          class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"
        >
          <button
            type="button"
            class="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted"
            onclick={() => (productToDelete = null)}
            disabled={deleting}
          >
            Cancelar
          </button>
          <button
            type="button"
            class="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
            disabled={deleting || deleteConfirmation !== productToDelete.name}
            onclick={confirmDelete}
          >
            {deleting ? "Eliminando…" : "Eliminar producto"}
          </button>
        </div>
      </div>
    </div>
  {/if}
</div>
