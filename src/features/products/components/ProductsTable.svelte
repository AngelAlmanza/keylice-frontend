<script lang="ts">
  import type { Product } from "@lib/types/products";
  import { formatShortDate } from "@lib/utils/date";

  interface Props {
    products: Product[];
    onSelect: (id: string) => void;
  }

  let { products, onSelect }: Props = $props();
</script>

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
      {#each products as product (product.id)}
        <tr class="hover:bg-slate-50/70">
          <td class="px-6 py-4">
            <button
              type="button"
              class="text-left font-semibold hover:text-brand"
              onclick={() => onSelect(product.id)}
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
              {formatShortDate(product.updatedAt)}
            </time>
          </td>
          <td class="px-6 py-4 text-right">
            <button
              type="button"
              class="rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-blue-50"
              onclick={() => onSelect(product.id)}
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
  {#each products as product (product.id)}
    <button
      type="button"
      class="block w-full p-5 text-left transition hover:bg-slate-50"
      onclick={() => onSelect(product.id)}
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="font-semibold">{product.name}</p>
          <p class="mt-1 text-sm text-muted">
            {product.description || "Sin descripción"}
          </p>
        </div>
        <span class="text-lg text-slate-400">›</span>
      </div>
      <div class="mt-4">
        <code class="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
          {product.code}
        </code>
      </div>
    </button>
  {/each}
</div>
