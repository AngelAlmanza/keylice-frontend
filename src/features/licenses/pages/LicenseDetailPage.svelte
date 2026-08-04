<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query";
  import LicenseForm from "@features/licenses/components/LicenseForm.svelte";
  import {
    licenseActivationsQueryOptions,
    licenseDetailQueryOptions,
  } from "@features/licenses/api/queries";
  import { productsListQueryOptions } from "@features/products/api/queries";
  import { useLicenseMutations } from "@features/licenses/api/mutations.svelte";
  import { licenseErrorMessage } from "@features/licenses/messages";
  import { toast } from "@lib/ui/toast.svelte";
  import type { Activation } from "@lib/types/licenses";
  import { formatShortDate } from "@lib/utils/date";
  import type { LicenseFormInput } from "@features/licenses/schemas/schemas";

  interface Props {
    licenseId: string;
    onNavigate: (route: string) => void;
  }

  let { licenseId, onNavigate }: Props = $props();

  const detailQuery = createQuery(() => licenseDetailQueryOptions(licenseId));
  const activationsQuery = createQuery(() =>
    licenseActivationsQueryOptions(licenseId),
  );
  const productsQuery = createQuery(() => productsListQueryOptions());

  const mutations = useLicenseMutations();

  const license = $derived(detailQuery.data ?? null);
  const activations = $derived(activationsQuery.data ?? []);
  const activeActivations = $derived(
    activations.filter((activation) => activation.status === "ACTIVE"),
  );
  const product = $derived(
    (productsQuery.data ?? []).find((item) => item.id === license?.productID),
  );
  const error = $derived(
    detailQuery.isError
      ? licenseErrorMessage(detailQuery.error, "cargar la licencia")
      : null,
  );
  let submitError = $state<string | null>(null);
  let actionError = $state<string | null>(null);
  type Confirmation =
    | { kind: "delete" | "deactivate-all" }
    | { kind: "deactivate-one"; activation: Activation };

  let confirming = $state<Confirmation | null>(null);

  function formValue() {
    if (!license) return undefined;
    return {
      productID: license.productID,
      type: license.type,
      validationMode: license.validationMode,
      expiresAt: license.expiresAt ?? "",
      maxActivations: license.maxActivations,
    };
  }

  async function updateLicense(input: LicenseFormInput) {
    if (!license) return;
    submitError = null;
    try {
      const { productID: _productID, ...update } = input;
      await mutations.update(license.id, {
        ...update,
        expiresAt: update.expiresAt || undefined,
      });
      toast.show("Cambios guardados y nueva revisión emitida.");
    } catch (error) {
      submitError = licenseErrorMessage(error, "actualizar la licencia");
    }
  }

  function requestConfirmation(next: Confirmation) {
    actionError = null;
    confirming = next;
  }

  async function confirmAction() {
    if (!license || !confirming) return;
    actionError = null;
    const action = confirming;
    try {
      if (action.kind === "delete") {
        await mutations.remove(license.id, license.productID);
        toast.show("Licencia eliminada correctamente.");
        onNavigate("/licenses");
        return;
      }
      if (action.kind === "deactivate-one") {
        await mutations.deactivate(license.id, action.activation.id);
        toast.show("Activación desactivada correctamente.");
        confirming = null;
        return;
      }
      await mutations.deactivateAll(license.id);
      toast.show("Activaciones desactivadas correctamente.");
      confirming = null;
    } catch (error) {
      actionError = licenseErrorMessage(error, "completar la acción");
    }
  }

  async function copyKey() {
    if (license) {
      await navigator.clipboard.writeText(license.key);
      toast.show("Clave copiada al portapapeles.");
    }
  }
</script>

<svelte:head>
  <title>Licencia | Keylice</title>
</svelte:head>

{#if detailQuery.isPending}
  <section class="mx-auto max-w-6xl space-y-5" aria-label="Cargando licencia">
    <div class="h-10 w-48 animate-pulse rounded bg-slate-100"></div>
    <div class="h-96 animate-pulse rounded-2xl bg-slate-100"></div>
  </section>
{:else if error}
  <section
    class="mx-auto max-w-xl rounded-2xl border border-line bg-white p-8 text-center"
  >
    <h1 class="text-xl font-semibold">No pudimos cargar la licencia</h1>
    <p class="mt-2 text-sm text-muted" role="alert">{error}</p>
    <button
      type="button"
      class="mt-6 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
      onclick={() => detailQuery.refetch()}
    >
      Reintentar
    </button>
  </section>
{:else if license}
  <section class="mx-auto max-w-6xl">
    <button
      type="button"
      class="text-sm font-semibold text-muted hover:text-ink"
      onclick={() => onNavigate("/licenses")}
    >
      ← Volver a licencias
    </button>
    <div
      class="mt-6 flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-start"
    >
      <div>
        <p class="text-sm font-medium text-brand">Licencia</p>
        <h1 class="mt-1 text-3xl font-semibold tracking-tight">
          {product?.name ?? "Producto"}
        </h1>
        <p class="mt-2 font-mono text-xs text-muted">
          {license.id} · Revisión {license.revision}
        </p>
      </div>
      <span
        class="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700"
      >
        {license.status}
      </span>
    </div>
    <div class="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div class="space-y-6">
        <section
          class="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)]"
        >
          <div class="flex items-start justify-between gap-4">
            <div>
              <h2 class="text-lg font-semibold">Clave firmada</h2>
              <p class="mt-1 text-sm text-muted">
                Guárdala de forma segura; es necesaria para activar el producto.
              </p>
            </div>
            <button
              type="button"
              class="rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-blue-50"
              onclick={copyKey}
            >
              Copiar
            </button>
          </div>
          <code
            class="mt-5 block break-all rounded-xl bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100"
          >
            {license.key}
          </code>
        </section>
        <section
          class="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)]"
        >
          <h2 class="text-lg font-semibold">Configuración</h2>
          {#if activeActivations.length}
            <div
              class="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <strong>Edición bloqueada.</strong> Hay activaciones activas. Desactívalas
              para emitir una nueva revisión.
            </div>
          {:else}
            <p class="mt-1 text-sm text-muted">
              Al guardar se incrementará la revisión y se emitirá una nueva
              clave.
            </p>
            <div class="mt-6">
              <LicenseForm
                products={productsQuery.data ?? []}
                license={formValue()}
                isEditing
                submitLabel="Guardar y emitir nueva revisión"
                isSubmitting={mutations.isUpdating}
                {submitError}
                onCancel={() => onNavigate("/licenses")}
                onSubmit={updateLicense}
              />
            </div>
          {/if}
        </section>
        <section
          class="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)]"
        >
          <div
            class="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"
          >
            <div>
              <h2 class="text-lg font-semibold">Activaciones</h2>
              <p class="mt-1 text-sm text-muted">
                {activeActivations.length} activa{activeActivations.length === 1
                  ? ""
                  : "s"} de {license.maxActivations} permitidas.
              </p>
            </div>
            {#if activeActivations.length}
              <button
                type="button"
                class="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100"
                onclick={() => requestConfirmation({ kind: "deactivate-all" })}
              >
                Desactivar todas
              </button>
            {/if}
          </div>
          {#if activationsQuery.isPending}
            <div class="mt-5 h-24 animate-pulse rounded-xl bg-slate-100"></div>
          {:else if activations.length}
            <div
              class="mt-5 divide-y divide-line rounded-xl border border-line"
            >
              {#each activations as activation (activation.id)}
                <div
                  class="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p class="text-sm font-semibold">{activation.deviceName}</p>
                    <p class="mt-1 font-mono text-xs text-muted">
                      {activation.deviceFingerprint}
                    </p>
                    <p class="mt-1 text-xs text-muted">
                      Última validación: {formatShortDate(
                        activation.lastValidationAt,
                      )}
                    </p>
                  </div>
                  <div class="flex items-center gap-2">
                    <span
                      class="rounded-full px-2 py-0.5 text-xs font-semibold {activation.status ===
                      'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'}"
                    >
                      {activation.status === "ACTIVE" ? "Activa" : "Inactiva"}
                    </span>
                    {#if activation.status === "ACTIVE"}
                      <button
                        type="button"
                        class="rounded-lg border border-line px-3 py-2 text-sm font-semibold hover:bg-slate-50"
                        onclick={() =>
                          requestConfirmation({
                            kind: "deactivate-one",
                            activation,
                          })}
                      >
                        Desactivar
                      </button>
                    {/if}
                  </div>
                </div>
              {/each}
            </div>
          {:else}
            <div
              class="mt-5 rounded-xl border border-dashed border-line bg-slate-50 p-5 text-sm text-muted"
            >
              No hay activaciones. La licencia puede editarse o eliminarse.
            </div>
          {/if}
          {#if actionError}
            <p class="mt-4 text-sm text-rose-700" role="alert">
              {actionError}
            </p>
          {/if}
        </section>
      </div>
      <aside class="space-y-6">
        <section class="rounded-2xl border border-line bg-white p-5">
          <h2 class="text-sm font-semibold">Resumen</h2>
          <dl class="mt-4 space-y-4 text-sm">
            <div>
              <dt class="text-muted">Tipo</dt>
              <dd class="mt-1 font-medium">
                {license.type === "PERMANENT" ? "Permanente" : "Suscripción"}
              </dd>
            </div>
            <div>
              <dt class="text-muted">Validación</dt>
              <dd class="mt-1 font-medium">
                {license.validationMode === "OFFLINE_SIGNED"
                  ? "Firmada offline"
                  : "Periódica online"}
              </dd>
            </div>
            <div>
              <dt class="text-muted">Expiración</dt>
              <dd class="mt-1 font-medium">
                {license.expiresAt
                  ? formatShortDate(license.expiresAt)
                  : "Sin expiración"}
              </dd>
            </div>
            <div>
              <dt class="text-muted">Emitida</dt>
              <dd class="mt-1 font-medium">
                {formatShortDate(license.createdAt)}
              </dd>
            </div>
          </dl>
        </section>
        <section class="rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
          <h2 class="text-sm font-semibold text-rose-900">Zona de peligro</h2>
          {#if activations.length}
            <p class="mt-2 text-sm text-rose-800">
              No se puede eliminar mientras conserve activaciones, incluso
              inactivas.
            </p>
          {:else}
            <p class="mt-2 text-sm text-rose-800">
              Esta acción elimina la licencia de forma permanente.
            </p>
            <button
              type="button"
              class="mt-4 w-full rounded-xl border border-rose-300 bg-white px-3 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
              onclick={() => requestConfirmation({ kind: "delete" })}
            >
              Eliminar licencia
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
    <h1 class="text-xl font-semibold">Licencia no encontrada</h1>
    <button
      type="button"
      class="mt-6 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
      onclick={() => onNavigate("/licenses")}
    >
      Volver a licencias
    </button>
  </section>
{/if}

{#if confirming}
  <div
    class="fixed inset-0 z-40 grid place-items-center bg-slate-950/35 p-4"
    role="presentation"
  >
    <div
      class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      role="dialog"
      aria-modal="true"
    >
      <h2 class="text-xl font-semibold">Confirmar acción</h2>
      <p class="mt-2 text-sm leading-6 text-muted">
        {confirming.kind === "delete"
          ? "Esta acción eliminará la licencia permanentemente."
          : confirming.kind === "deactivate-one"
              ? `${confirming.activation.deviceName} dejará de utilizar esta licencia y se liberará un cupo.`
              : "Esta acción desactivará todas las activaciones activas."}
      </p>
      {#if actionError}
        <p class="mt-3 text-sm text-rose-700" role="alert">
          {actionError}
        </p>
      {/if}
      <div class="mt-6 flex justify-end gap-3">
        <button
          type="button"
          class="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted"
          onclick={() => (confirming = null)}
          disabled={mutations.isChangingActivations || mutations.isDeleting}
        >
          Cancelar
        </button>
        <button
          type="button"
          class="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          onclick={confirmAction}
          disabled={mutations.isChangingActivations || mutations.isDeleting}
        >
          {mutations.isChangingActivations || mutations.isDeleting
            ? "Procesando…"
            : confirming.kind === "deactivate-one"
              ? "Desactivar dispositivo"
              : "Confirmar"}
        </button>
      </div>
    </div>
  </div>
{/if}
