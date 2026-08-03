<script lang="ts">
  import type { Product } from "@lib/types/products";

  interface Props {
    product: Product;
    isDeleting?: boolean;
    error?: string | null;
    onCancel: () => void;
    onConfirm: () => void;
  }

  let {
    product,
    isDeleting = false,
    error = null,
    onCancel,
    onConfirm,
  }: Props = $props();
  let confirmation = $state("");

  $effect(() => {
    product.id;
    confirmation = "";
  });
</script>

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
      Eliminar {product.name}
    </h2>
    <p class="mt-2 text-sm leading-6 text-muted">
      Esta acción no se puede deshacer. Confirma escribiendo el nombre exacto
      del producto.
    </p>
    <label class="mt-5 block text-sm font-medium" for="delete-confirmation">
      Escribe <strong>{product.name}</strong>
    </label>
    <input
      id="delete-confirmation"
      class="mt-2 w-full rounded-xl border border-line px-3.5 py-3 text-sm"
      bind:value={confirmation}
      autocomplete="off"
    />
    {#if error}
      <p class="mt-3 text-sm text-rose-700" role="alert">
        {error}
      </p>
    {/if}
    <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <button
        type="button"
        class="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted"
        onclick={onCancel}
        disabled={isDeleting}
      >
        Cancelar
      </button>
      <button
        type="button"
        class="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
        disabled={isDeleting || confirmation !== product.name}
        onclick={onConfirm}
      >
        {isDeleting ? "Eliminando…" : "Eliminar producto"}
      </button>
    </div>
  </div>
</div>
