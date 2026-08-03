<script lang="ts">
  import { licenseSchema, type LicenseFormInput } from "../schemas/schemas";

  interface ProductOption {
    id: string;
    name: string;
    code: string;
  }

  interface Props {
    products: ProductOption[];
    license?: Omit<LicenseFormInput, "productID"> & { productID?: string };
    isEditing?: boolean;
    submitLabel: string;
    isSubmitting?: boolean;
    submitError?: string | null;
    onCancel: () => void;
    onSubmit: (input: LicenseFormInput) => void;
  }

  let {
    products,
    license,
    isEditing = false,
    submitLabel,
    isSubmitting = false,
    submitError = null,
    onCancel,
    onSubmit,
  }: Props = $props();

  let productID = $state("");
  let type = $state<LicenseFormInput["type"]>("PERMANENT");
  let validationMode =
    $state<LicenseFormInput["validationMode"]>("OFFLINE_SIGNED");
  let expiresAt = $state("");
  let maxActivations = $state(1);
  let errors = $state<Record<string, string>>({});
  let initialized = $state(false);

  $effect(() => {
    if (initialized) return;
    initialized = true;
    productID = license?.productID ?? products[0]?.id ?? "";
    type = license?.type ?? "PERMANENT";
    validationMode = license?.validationMode ?? "OFFLINE_SIGNED";
    expiresAt = license?.expiresAt ? license.expiresAt.slice(0, 16) : "";
    maxActivations = license?.maxActivations ?? 1;
  });

  function submitForm() {
    const result = licenseSchema.safeParse({
      productID,
      type,
      validationMode,
      expiresAt,
      maxActivations,
    });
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
    onSubmit({
      ...result.data,
      expiresAt: result.data.expiresAt
        ? new Date(result.data.expiresAt).toISOString()
        : "",
    });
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
    <label
      class="mb-2 block text-sm font-medium text-ink"
      for="license-product"
    >
      Producto <span class="text-rose-600">*</span>
    </label>
    <select
      id="license-product"
      class="w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:cursor-not-allowed disabled:bg-slate-50"
      bind:value={productID}
      disabled={isEditing}
      aria-invalid={Boolean(errors.productID)}
    >
      <option value="" disabled>Selecciona un producto</option>
      {#each products as product}
        <option value={product.id}>{product.name} · {product.code}</option>
      {/each}
    </select>
    {#if isEditing}
      <p class="mt-2 text-sm text-muted">
        El producto no se puede cambiar después de emitir una licencia.
      </p>
    {:else if errors.productID}
      <p class="mt-2 text-sm text-rose-600">
        {errors.productID}
      </p>
    {/if}
  </div>

  <fieldset>
    <legend class="mb-3 text-sm font-medium text-ink">
      Tipo de licencia <span class="text-rose-600">*</span>
    </legend>
    <div class="grid gap-3 sm:grid-cols-2">
      <label
        class="cursor-pointer rounded-xl border p-4 transition {type ===
        'PERMANENT'
          ? 'border-brand bg-blue-50/60 ring-1 ring-brand'
          : 'border-line hover:border-slate-300'}"
      >
        <input
          class="sr-only"
          type="radio"
          bind:group={type}
          value="PERMANENT"
        />
        <span class="block text-sm font-semibold">Permanente</span>
        <span class="mt-1 block text-xs leading-5 text-muted">
          Sin fecha de expiración.
        </span>
      </label>
      <label
        class="cursor-pointer rounded-xl border p-4 transition {type ===
        'SUBSCRIPTION'
          ? 'border-brand bg-blue-50/60 ring-1 ring-brand'
          : 'border-line hover:border-slate-300'}"
      >
        <input
          class="sr-only"
          type="radio"
          bind:group={type}
          value="SUBSCRIPTION"
        />
        <span class="block text-sm font-semibold">Suscripción</span>
        <span class="mt-1 block text-xs leading-5 text-muted">
          Requiere una fecha futura.
        </span>
      </label>
    </div>
  </fieldset>

  <fieldset>
    <legend class="mb-3 text-sm font-medium text-ink">
      Modo de validación <span class="text-rose-600">*</span>
    </legend>
    <div class="grid gap-3 sm:grid-cols-2">
      <label
        class="cursor-pointer rounded-xl border p-4 transition {validationMode ===
        'OFFLINE_SIGNED'
          ? 'border-brand bg-blue-50/60 ring-1 ring-brand'
          : 'border-line hover:border-slate-300'}"
      >
        <input
          class="sr-only"
          type="radio"
          bind:group={validationMode}
          value="OFFLINE_SIGNED"
        />
        <span class="block text-sm font-semibold">Firmada offline</span>
        <span class="mt-1 block text-xs leading-5 text-muted">
          La app valida la clave sin conexión.
        </span>
      </label>
      <label
        class="cursor-pointer rounded-xl border p-4 transition {validationMode ===
        'ONLINE_PERIODIC'
          ? 'border-brand bg-blue-50/60 ring-1 ring-brand'
          : 'border-line hover:border-slate-300'}"
      >
        <input
          class="sr-only"
          type="radio"
          bind:group={validationMode}
          value="ONLINE_PERIODIC"
        />
        <span class="block text-sm font-semibold">Validación periódica</span>
        <span class="mt-1 block text-xs leading-5 text-muted">
          La app confirma periódicamente con el API.
        </span>
      </label>
    </div>
  </fieldset>

  {#if type === "SUBSCRIPTION"}
    <div>
      <label
        class="mb-2 block text-sm font-medium text-ink"
        for="license-expiration"
      >
        Fecha de expiración <span class="text-rose-600">*</span>
      </label>
      <input
        id="license-expiration"
        class="w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-ink outline-none transition {errors.expiresAt
          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
          : 'border-line focus:border-brand focus:ring-brand/10'} focus:ring-4"
        type="datetime-local"
        bind:value={expiresAt}
        aria-invalid={Boolean(errors.expiresAt)}
      />
      <p class="mt-2 text-sm text-muted">
        Se guardará como fecha RFC3339 y se mostrará en tu zona horaria.
      </p>
      {#if errors.expiresAt}
        <p class="mt-2 text-sm text-rose-600">
          {errors.expiresAt}
        </p>
      {/if}
    </div>
  {/if}

  <div>
    <label class="mb-2 block text-sm font-medium text-ink" for="license-max">
      Límite de activaciones <span class="text-rose-600">*</span>
    </label>
    <input
      id="license-max"
      class="w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-ink outline-none transition {errors.maxActivations
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
        : 'border-line focus:border-brand focus:ring-brand/10'} focus:ring-4"
      type="number"
      min="1"
      step="1"
      bind:value={maxActivations}
      aria-invalid={Boolean(errors.maxActivations)}
    />
    <p class="mt-2 text-sm text-muted">Al menos una activación por licencia.</p>
    {#if errors.maxActivations}
      <p class="mt-2 text-sm text-rose-600">
        {errors.maxActivations}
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
      class="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-slate-50 hover:text-ink disabled:opacity-50"
      onclick={onCancel}
      disabled={isSubmitting}
    >
      Cancelar
    </button>
    <button
      type="submit"
      class="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none disabled:opacity-70"
      disabled={isSubmitting}
    >
      {isSubmitting ? "Guardando…" : submitLabel}
    </button>
  </div>
</form>
