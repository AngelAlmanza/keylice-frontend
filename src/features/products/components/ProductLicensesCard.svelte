<script lang="ts">
  import type { LicenseSummary } from "@lib/types/products";

  interface Props {
    licenses: LicenseSummary[];
  }

  let { licenses }: Props = $props();
</script>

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
      {licenses.length}
    </span>
  </div>
  {#if licenses.length}
    <ul class="mt-5 divide-y divide-line rounded-xl border border-line">
      {#each licenses as license (license.id)}
        <li class="flex items-center justify-between gap-4 p-4">
          <div>
            <p class="font-mono text-xs text-ink">{license.id}</p>
            <p class="mt-1 text-sm text-muted">
              {license.type} · {license.validationMode}
            </p>
          </div>
          <span class="text-sm font-medium">Rev. {license.revision}</span>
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
