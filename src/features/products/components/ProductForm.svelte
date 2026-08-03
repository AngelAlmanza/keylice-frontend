<script lang="ts">
  import { productSchema } from "@features/products/schemas/product.schema";
  import type { ProductInput } from "@lib/types/products";

  interface ProductFormValues extends ProductInput {
    id?: string;
  }

  interface Props {
    product?: ProductFormValues;
    isCodeLocked?: boolean;
    submitLabel: string;
    isSubmitting?: boolean;
    submitError?: string | null;
    onCancel: () => void;
    onSubmit: (input: ProductInput) => void;
  }

  let {
    product,
    isCodeLocked = false,
    submitLabel,
    isSubmitting = false,
    submitError = null,
    onCancel,
    onSubmit,
  }: Props = $props();

  let name = $state("");
  let code = $state("");
  let description = $state("");
  let errors = $state<Record<string, string>>({});
  let initializedProductId = $state<string | undefined>();

  $effect(() => {
    if (product?.id === initializedProductId) return;

    initializedProductId = product?.id;
    name = product?.name ?? "";
    code = product?.code ?? "";
    description = product?.description ?? "";
    errors = {};
  });

  function submitForm() {
    const result = productSchema.safeParse({ name, code, description });
    if (!result.success) {
      errors = Object.fromEntries(
        result.error.issues.map((issue) => [
          String(issue.path[0]),
          issue.message,
        ]),
      );
      return;
    }

    errors = {};
    onSubmit(result.data);
  }

  function normalizeCode(value: string) {
    return value.toLowerCase().replace(/[^a-z0-9-]/g, "");
  }
</script>

<form
  class="space-y-6"
  onsubmit={(event) => {
    event.preventDefault();
    submitForm();
  }}
  novalidate
>
  <div>
    <label class="mb-2 block text-sm font-medium text-ink" for="product-name">
      Nombre <span class="text-rose-600">*</span>
    </label>
    <input
      id="product-name"
      class="w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:ring-4 {errors.name
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
        : 'border-line focus:border-brand focus:ring-brand/10'}"
      bind:value={name}
      aria-invalid={Boolean(errors.name)}
      aria-describedby={errors.name ? "product-name-error" : undefined}
      maxlength="255"
      placeholder="Ej. Keylice POS"
    />
    {#if errors.name}
      <p id="product-name-error" class="mt-2 text-sm text-rose-600">
        {errors.name}
      </p>
    {/if}
  </div>

  <div>
    <div class="mb-2 flex items-center justify-between gap-3">
      <label class="block text-sm font-medium text-ink" for="product-code">
        Código <span class="text-rose-600">*</span>
      </label>
      <span class="text-xs text-muted">{code.trim().length}/20</span>
    </div>
    <input
      id="product-code"
      class="w-full rounded-xl border bg-white px-3.5 py-3 font-mono text-sm text-ink outline-none transition placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 focus:ring-4 {errors.code
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
        : 'border-line focus:border-brand focus:ring-brand/10'}"
      value={code}
      oninput={(event) => (code = normalizeCode(event.currentTarget.value))}
      disabled={isCodeLocked}
      aria-invalid={Boolean(errors.code)}
      aria-describedby={isCodeLocked
        ? "product-code-help"
        : errors.code
          ? "product-code-error"
          : "product-code-format"}
      maxlength="20"
      placeholder="keylice-pos"
    />
    {#if isCodeLocked}
      <p
        id="product-code-help"
        class="mt-2 flex items-start gap-2 text-sm leading-5 text-amber-700"
      >
        <svg
          class="mt-0.5 size-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        No se puede modificar mientras existan licencias asociadas.
      </p>
    {:else if errors.code}
      <p id="product-code-error" class="mt-2 text-sm text-rose-600">
        {errors.code}
      </p>
    {:else}
      <p id="product-code-format" class="mt-2 text-sm text-muted">
        Sólo minúsculas, números y guiones. No se permiten espacios.
      </p>
    {/if}
  </div>

  <div>
    <div class="mb-2 flex items-center justify-between gap-3">
      <label
        class="block text-sm font-medium text-ink"
        for="product-description"
      >
        Descripción <span class="font-normal text-muted">(opcional)</span>
      </label>
      <span class="text-xs text-muted">{description.trim().length}/255</span>
    </div>
    <textarea
      id="product-description"
      class="min-h-28 w-full resize-y rounded-xl border bg-white px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:ring-4 {errors.description
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
        : 'border-line focus:border-brand focus:ring-brand/10'}"
      bind:value={description}
      aria-invalid={Boolean(errors.description)}
      aria-describedby={errors.description
        ? "product-description-error"
        : undefined}
      maxlength="255"
      placeholder="Describe brevemente el producto y su uso."
    ></textarea>
    {#if errors.description}
      <p id="product-description-error" class="mt-2 text-sm text-rose-600">
        {errors.description}
      </p>
    {/if}
  </div>

  <div
    class="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-end"
  >
    {#if submitError}
      <p class="self-center text-sm text-rose-700" role="alert">
        {submitError}
      </p>
    {/if}
    <button
      type="button"
      class="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-slate-50 hover:text-ink focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none disabled:opacity-50"
      onclick={onCancel}
      disabled={isSubmitting}
    >
      Cancelar
    </button>
    <button
      type="submit"
      class="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
      disabled={isSubmitting}
    >
      {isSubmitting ? "Guardando…" : submitLabel}
    </button>
  </div>
</form>
