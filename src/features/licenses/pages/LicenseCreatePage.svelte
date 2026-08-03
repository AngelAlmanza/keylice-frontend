<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query";
  import LicenseForm from "@features/licenses/components/LicenseForm.svelte";
  import { useLicenseMutations } from "@features/licenses/api/mutations.svelte";
  import { productsListQueryOptions } from "@features/products/api/queries";
  import { licenseErrorMessage } from "@features/licenses/messages";
  import { toast } from "@lib/ui/toast.svelte";
  import type { CreateLicenseInput } from "@lib/types/licenses";
  import type { LicenseFormInput } from "@features/licenses/schemas/schemas";

  interface Props {
    onNavigate: (route: string) => void;
  }

  let { onNavigate }: Props = $props();
  const productsQuery = createQuery(() => productsListQueryOptions());
  const mutations = useLicenseMutations();
  let submitError = $state<string | null>(null);

  async function createLicense(input: LicenseFormInput) {
    submitError = null;
    try {
      const license = await mutations.create({
        ...input,
        expiresAt: input.expiresAt || undefined,
      } satisfies CreateLicenseInput);
      toast.show("Licencia emitida correctamente.");
      onNavigate(`/licenses/${license.id}`);
    } catch (error) {
      submitError = licenseErrorMessage(error, "emitir la licencia");
    }
  }
</script>

<svelte:head>
  <title>Nueva licencia | Keylice</title>
</svelte:head>

<section class="mx-auto max-w-2xl">
  <button
    type="button"
    class="text-sm font-semibold text-muted hover:text-ink"
    onclick={() => onNavigate("/licenses")}
  >
    ← Volver a licencias
  </button>
  <div
    class="mt-6 rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)] sm:p-8"
  >
    <p class="text-sm font-medium text-brand">Nueva licencia</p>
    <h1 class="mt-1 text-3xl font-semibold tracking-tight">Emitir licencia</h1>
    <p class="mt-3 text-sm leading-6 text-muted">
      El API firmará una clave única al emitirla.
    </p>
    {#if productsQuery.isPending}
      <div class="mt-8 h-96 animate-pulse rounded-xl bg-slate-100"></div>
    {:else if productsQuery.isError}
      <p class="mt-6 text-sm text-rose-700" role="alert">
        No se pudieron cargar los productos. Inténtalo de nuevo.
      </p>
    {:else if productsQuery.data?.length}
      <div class="mt-8">
        <LicenseForm
          products={productsQuery.data}
          submitLabel="Emitir licencia"
          isSubmitting={mutations.isCreating}
          {submitError}
          onCancel={() => onNavigate("/licenses")}
          onSubmit={createLicense}
        />
      </div>
    {:else}
      <p class="mt-6 text-sm text-muted">
        Necesitas crear un producto antes de emitir una licencia.
      </p>
      <button
        type="button"
        class="mt-4 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
        onclick={() => onNavigate("/products/new")}
      >
        Crear producto
      </button>
    {/if}
  </div>
</section>
