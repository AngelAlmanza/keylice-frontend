<script lang="ts">
  import type { ProductInput } from "@lib/types/products";
  import { toast } from "@lib/ui/toast.svelte";
  import { productErrorMessage } from "@features/products/messages";
  import { useProductMutations } from "@features/products/api/mutations.svelte";
  import ProductForm from "@features/products/components/ProductForm.svelte";

  interface Props {
    onNavigate: (route: string) => void;
  }

  let { onNavigate }: Props = $props();
  const productMutations = useProductMutations();
  let submitError = $state<string | null>(null);

  async function createProduct(input: ProductInput): Promise<void> {
    submitError = null;
    try {
      const product = await productMutations.create(input);
      toast.show("Producto creado correctamente.");
      onNavigate(`/products/${product.id}`);
    } catch (error) {
      submitError = productErrorMessage(error, "crear el producto");
    }
  }
</script>

<svelte:head>
  <title>Nuevo producto | Keylice</title>
</svelte:head>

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
    <h1 class="mt-1 text-3xl font-semibold tracking-tight">Crea un producto</h1>
    <p class="mt-3 text-sm leading-6 text-muted">
      Define la información base para comenzar a emitir licencias.
    </p>
    <div class="mt-8">
      <ProductForm
        submitLabel="Crear producto"
        isSubmitting={productMutations.isCreating}
        {submitError}
        onCancel={() => onNavigate("/products")}
        onSubmit={createProduct}
      />
    </div>
  </div>
</section>
