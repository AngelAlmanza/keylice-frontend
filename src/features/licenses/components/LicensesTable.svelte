<script lang="ts">
  import type { License } from "@lib/types/licenses";
  import { formatShortDate } from "@lib/utils/date";

  interface Props {
    licenses: License[];
    productNames: Map<string, string>;
    onSelect: (id: string) => void;
  }

  let { licenses, productNames, onSelect }: Props = $props();
  const labelType = (type: License["type"]) =>
    type === "PERMANENT" ? "Permanente" : "Suscripción";
</script>

<div class="hidden overflow-x-auto md:block">
  <table class="w-full text-left">
    <thead
      class="border-b border-line bg-slate-50/60 text-xs font-semibold tracking-wide text-muted uppercase"
    >
      <tr>
        <th class="px-6 py-3.5">Producto</th>
        <th class="px-6 py-3.5">Tipo</th>
        <th class="px-6 py-3.5">Activaciones</th>
        <th class="px-6 py-3.5">Expiración</th>
        <th class="px-6 py-3.5"><span class="sr-only">Acciones</span></th>
      </tr>
    </thead>
    <tbody class="divide-y divide-line">
      {#each licenses as license (license.id)}
        <tr class="hover:bg-slate-50/70">
          <td class="px-6 py-4">
            <button
              type="button"
              class="text-left font-semibold hover:text-brand"
              onclick={() => onSelect(license.id)}
              >{productNames.get(license.productID) ?? license.productID}
            </button>
            <p class="mt-1 text-xs text-muted">
              Rev. {license.revision} · {license.validationMode ===
              "OFFLINE_SIGNED"
                ? "Offline"
                : "Online"}
            </p>
          </td>
          <td class="px-6 py-4">
            <span
              class="rounded-full px-2.5 py-1 text-xs font-semibold {license.type ===
              'PERMANENT'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-violet-50 text-violet-700'}"
            >
              {labelType(license.type)}
            </span>
          </td>
          <td class="px-6 py-4 text-sm text-muted">
            Máx. {license.maxActivations}
          </td>
          <td class="px-6 py-4 text-sm text-muted">
            {license.expiresAt
              ? formatShortDate(license.expiresAt)
              : "Sin expiración"}
          </td>
          <td class="px-6 py-4 text-right">
            <button
              type="button"
              class="rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-blue-50"
              onclick={() => onSelect(license.id)}
            >
              Ver detalle
            </button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
<div class="divide-y divide-line md:hidden">
  {#each licenses as license (license.id)}
    <button
      type="button"
      class="block w-full p-5 text-left hover:bg-slate-50"
      onclick={() => onSelect(license.id)}
    >
      <p class="font-semibold">
        {productNames.get(license.productID) ?? license.productID}
      </p>
      <p class="mt-1 text-sm text-muted">
        {labelType(license.type)} · Rev. {license.revision}
      </p>
      <p class="mt-3 text-xs text-muted">
        {license.expiresAt
          ? `Expira ${formatShortDate(license.expiresAt)}`
          : "Sin expiración"}
      </p>
    </button>
  {/each}
</div>
