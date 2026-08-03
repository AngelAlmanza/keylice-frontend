<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query";
  import type { Product, ProductInput } from "@lib/types/products";
  import { toast } from "@lib/ui/toast.svelte";
  import { formatShortDate } from "@lib/utils/date";
  import DeleteProductDialog from "@features/products/components/DeleteProductDialog.svelte";
  import ProductForm from "@features/products/components/ProductForm.svelte";
  import ProductLicensesCard from "@features/products/components/ProductLicensesCard.svelte";
  import { productErrorMessage } from "@features/products/messages";
  import { productWithLicensesQueryOptions } from "@features/products/api/queries";
  import { useProductMutations } from "@features/products/api/mutations.svelte";

  interface Props {
    productId: string;
    onNavigate: (route: string) => void;
  }

  let { productId, onNavigate }: Props = $props();
  const productMutations = useProductMutations();
  const detailQuery = createQuery(() =>
    productWithLicensesQueryOptions(productId),
  );
  const detail = $derived(detailQuery.data ?? null);
  const error = $derived(
    detailQuery.isError
      ? productErrorMessage(detailQuery.error, "cargar el producto")
      : null,
  );
  let submitError = $state<string | null>(null);
  let deleteError = $state<string | null>(null);
  let productToDelete = $state<Product | null>(null);

  async function updateProduct(input: ProductInput): Promise<void> {
    if (!detail) return;
    submitError = null;
    try {
      await productMutations.update(detail.product.id, input);
      toast.show("Cambios guardados correctamente.");
    } catch (error) {
      submitError = productErrorMessage(error, "guardar los cambios");
    }
  }

  async function deleteProduct(): Promise<void> {
    const product = productToDelete;
    if (!product) return;
    deleteError = null;
    try {
      await productMutations.remove(product.id);
      productToDelete = null;
      toast.show("Producto eliminado correctamente.");
      onNavigate("/products");
    } catch (error) {
      deleteError = productErrorMessage(error, "eliminar el producto");
    }
  }
</script>

<svelte:head>
  <title>Producto | Keylice</title>
</svelte:head>

{#if detailQuery.isPending}
  <section class="mx-auto max-w-5xl space-y-5" aria-label="Cargando producto">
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
      onclick={() => detailQuery.refetch()}>Reintentar</button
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
    <div class="mt-6 border-b border-line pb-6">
      <p class="text-sm font-medium text-brand">Producto</p>
      <h1 class="mt-1 text-3xl font-semibold tracking-tight">{product.name}</h1>
      <div class="mt-3 flex gap-3">
        <code class="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">
          {product.code}
        </code>
        <span class="text-sm text-muted">
          Creado el {formatShortDate(product.createdAt)}
        </span>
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
              <strong>El código está protegido.</strong> El API no permite cambiarlo
              mientras existan licencias asociadas.
            </div>
          {/if}
          <div class="mt-7">
            <ProductForm
              {product}
              isCodeLocked={detail.licenses.length > 0}
              submitLabel="Guardar cambios"
              isSubmitting={productMutations.isUpdating}
              {submitError}
              onCancel={() => onNavigate("/products")}
              onSubmit={updateProduct}
            />
          </div>
        </section>
        <ProductLicensesCard licenses={detail.licenses} />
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
                {formatShortDate(product.updatedAt)}
              </dd>
            </div>
            <div>
              <dt class="text-muted">Identificador</dt>
              <dd class="mt-1 break-all font-mono text-xs">{product.id}</dd>
            </div>
          </dl>
        </section>
        <section class="rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
          <h2 class="text-sm font-semibold text-rose-900">Zona de peligro</h2>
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
              onclick={() => (productToDelete = product)}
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

{#if productToDelete}
  <DeleteProductDialog
    product={productToDelete}
    isDeleting={productMutations.isDeleting}
    error={deleteError}
    onCancel={() => (productToDelete = null)}
    onConfirm={deleteProduct}
  />
{/if}
