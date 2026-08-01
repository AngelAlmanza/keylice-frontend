<script lang="ts">
  import ProductForm from './ProductForm.svelte'
  import type { ProductInput } from './schemas'

  interface Product extends ProductInput {
    id: string
    licenseCount: number
    createdAt: string
    updatedAt: string
  }

  interface Props {
    route: string
    onNavigate: (route: string) => void
    onLogout: () => void
  }

  let { route, onNavigate, onLogout }: Props = $props()

  let products = $state<Product[]>([
    { id: 'pos', name: 'Keylice POS', code: 'keylice-pos', description: 'Licenciamiento para puntos de venta.', licenseCount: 24, createdAt: '2026-06-17T16:30:00.000Z', updatedAt: '2026-07-29T18:42:00.000Z' },
    { id: 'gym', name: 'Gym Manager', code: 'gym-manager', description: 'Administración de membresías y operaciones de gimnasio.', licenseCount: 0, createdAt: '2026-06-25T15:15:00.000Z', updatedAt: '2026-06-25T15:15:00.000Z' },
    { id: 'cafe', name: 'Café Control', code: 'cafe-control', description: 'Operación y ventas para cafeterías.', licenseCount: 3, createdAt: '2026-07-08T14:10:00.000Z', updatedAt: '2026-07-22T10:05:00.000Z' },
  ])
  let search = $state('')
  let toast = $state<string | null>(null)
  let productToDelete = $state<Product | null>(null)
  let deleteConfirmation = $state('')

  const filteredProducts = $derived(products.filter((product) => {
    const query = search.trim().toLowerCase()
    return !query || product.name.toLowerCase().includes(query) || product.code.toLowerCase().includes(query)
  }))

  function productIdFromRoute() {
    return route.startsWith('/products/') ? route.split('/')[2] : undefined
  }

  function currentProduct() {
    const id = productIdFromRoute()
    return products.find((product) => product.id === id)
  }

  function formatDate(value: string) {
    return new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
  }

  function showToast(message: string) {
    toast = message
    window.setTimeout(() => {
      if (toast === message) toast = null
    }, 3200)
  }

  function createProduct(input: ProductInput) {
    const now = new Date().toISOString()
    const product: Product = { ...input, id: `product-${Date.now()}`, licenseCount: 0, createdAt: now, updatedAt: now }
    products = [product, ...products]
    showToast('Producto creado correctamente. Esta es una simulación local.')
    onNavigate(`/products/${product.id}`)
  }

  function updateProduct(product: Product, input: ProductInput) {
    products = products.map((item) => item.id === product.id ? { ...item, ...input, code: product.licenseCount > 0 ? product.code : input.code, updatedAt: new Date().toISOString() } : item)
    showToast('Cambios guardados localmente. Aún no se conectan al API.')
  }

  function openDelete(product: Product) {
    if (product.licenseCount > 0) return
    productToDelete = product
    deleteConfirmation = ''
  }

  function confirmDelete() {
    if (!productToDelete || deleteConfirmation !== productToDelete.name) return
    products = products.filter((product) => product.id !== productToDelete?.id)
    showToast('Producto eliminado localmente.')
    productToDelete = null
    onNavigate('/products')
  }
</script>

<svelte:head>
  <title>Productos | Keylice</title>
</svelte:head>

<div class="min-h-svh bg-canvas text-ink">
  <header class="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
    <div class="mx-auto flex h-16 max-w-360 items-center justify-between px-4 sm:px-6 lg:px-8">
      <button type="button" class="flex items-center gap-3 text-lg font-semibold tracking-tight" onclick={() => onNavigate('/') }><span class="grid size-9 place-items-center rounded-xl bg-brand text-xl font-bold text-white">K</span>Keylice</button>
      <div class="flex items-center gap-3">
        <span class="hidden text-sm text-muted sm:block">Administrador</span>
        <button type="button" class="grid size-9 place-items-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600" aria-label="Abrir menú de administrador">A</button>
        <button type="button" class="hidden text-sm font-medium text-muted hover:text-ink sm:block" onclick={onLogout}>Cerrar sesión</button>
      </div>
    </div>
  </header>

  <div class="mx-auto flex max-w-360">
    <aside class="sticky top-16 hidden h-[calc(100svh-4rem)] w-60 shrink-0 border-r border-line bg-white px-4 py-6 lg:block">
      <p class="px-3 text-xs font-semibold tracking-wider text-muted uppercase">Administración</p>
      <nav class="mt-3 space-y-1" aria-label="Navegación principal">
        <button type="button" class="flex w-full items-center gap-3 rounded-lg bg-blue-50 px-3 py-2.5 text-left text-sm font-semibold text-brand" onclick={() => onNavigate('/products')}><svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 9h.01M15 9h.01"/></svg>Productos</button>
        <button type="button" class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-muted transition hover:bg-slate-50 hover:text-ink" onclick={() => onNavigate('/licenses')}><svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h10M7 13h6"/></svg>Licencias</button>
      </nav>
    </aside>

    <main class="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
      {#if route === '/products'}
        <section class="mx-auto max-w-6xl">
          <div class="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div><p class="text-sm font-medium text-brand">Administración</p><h1 class="mt-1 text-3xl font-semibold tracking-tight">Productos</h1><p class="mt-2 text-sm leading-6 text-muted">Gestiona los productos que podrán emitir licencias.</p></div>
            <button type="button" class="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none" onclick={() => onNavigate('/products/new')}><svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Nuevo producto</button>
          </div>

          <div class="mt-8 rounded-2xl border border-line bg-white shadow-[0_12px_34px_rgba(26,45,77,0.05)]">
            <div class="border-b border-line p-4 sm:flex sm:items-center sm:justify-between sm:px-6">
              <div class="relative max-w-md flex-1"><svg class="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input class="w-full rounded-xl border border-line bg-white py-2.5 pr-3 pl-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10" type="search" bind:value={search} placeholder="Buscar por nombre o código" aria-label="Buscar productos" /></div>
              <p class="mt-3 text-sm text-muted sm:mt-0">{filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'}</p>
            </div>

            {#if filteredProducts.length > 0}
              <div class="hidden overflow-x-auto md:block"><table class="w-full text-left"><thead class="border-b border-line bg-slate-50/60 text-xs font-semibold tracking-wide text-muted uppercase"><tr><th class="px-6 py-3.5">Producto</th><th class="px-6 py-3.5">Código</th><th class="px-6 py-3.5">Licencias</th><th class="px-6 py-3.5">Actualizado</th><th class="px-6 py-3.5"><span class="sr-only">Acciones</span></th></tr></thead><tbody class="divide-y divide-line">{#each filteredProducts as product (product.id)}<tr class="transition hover:bg-slate-50/70"><td class="px-6 py-4"><button type="button" class="text-left font-semibold text-ink hover:text-brand" onclick={() => onNavigate(`/products/${product.id}`)}>{product.name}</button><p class="mt-1 max-w-sm truncate text-sm text-muted">{product.description || 'Sin descripción'}</p></td><td class="px-6 py-4"><code class="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{product.code}</code></td><td class="px-6 py-4 text-sm text-muted">{product.licenseCount}</td><td class="px-6 py-4 text-sm text-muted"><time datetime={product.updatedAt}>{formatDate(product.updatedAt)}</time></td><td class="px-6 py-4 text-right"><button type="button" class="rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-blue-50 focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none" onclick={() => onNavigate(`/products/${product.id}`)}>Ver detalle</button></td></tr>{/each}</tbody></table></div>
              <div class="divide-y divide-line md:hidden">{#each filteredProducts as product (product.id)}<button type="button" class="block w-full p-5 text-left transition hover:bg-slate-50" onclick={() => onNavigate(`/products/${product.id}`)}><div class="flex items-start justify-between gap-3"><div><p class="font-semibold">{product.name}</p><p class="mt-1 text-sm text-muted">{product.description || 'Sin descripción'}</p></div><span class="text-lg text-slate-400">›</span></div><div class="mt-4 flex items-center gap-3"><code class="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">{product.code}</code><span class="text-xs text-muted">{product.licenseCount} licencias</span></div></button>{/each}</div>
            {:else}
              <div class="px-6 py-16 text-center"><div class="mx-auto grid size-12 place-items-center rounded-full bg-blue-50 text-brand"><svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></div><h2 class="mt-4 font-semibold">No encontramos productos</h2><p class="mt-2 text-sm text-muted">Prueba con otro nombre o código.</p></div>
            {/if}
          </div>
        </section>
      {:else if route === '/products/new'}
        <section class="mx-auto max-w-2xl"><button type="button" class="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-ink" onclick={() => onNavigate('/products')}><span aria-hidden="true">←</span>Volver a productos</button><div class="mt-6 rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)] sm:p-8"><p class="text-sm font-medium text-brand">Nuevo producto</p><h1 class="mt-1 text-3xl font-semibold tracking-tight">Crea un producto</h1><p class="mt-3 max-w-xl text-sm leading-6 text-muted">Define la información base para comenzar a emitir licencias. El código se podrá cambiar sólo mientras no existan licencias.</p><div class="mt-8"><ProductForm submitLabel="Crear producto" onCancel={() => onNavigate('/products')} onSubmit={createProduct} /></div></div></section>
      {:else if currentProduct()}
        {@const product = currentProduct()!}
        <section class="mx-auto max-w-5xl"><button type="button" class="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-ink" onclick={() => onNavigate('/products')}><span aria-hidden="true">←</span>Volver a productos</button><div class="mt-6 flex flex-col justify-between gap-5 border-b border-line pb-6 sm:flex-row sm:items-start"><div><p class="text-sm font-medium text-brand">Producto</p><h1 class="mt-1 text-3xl font-semibold tracking-tight">{product.name}</h1><div class="mt-3 flex flex-wrap items-center gap-3"><code class="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{product.code}</code><span class="text-sm text-muted">Creado el {formatDate(product.createdAt)}</span></div></div><button type="button" class="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none" onclick={() => document.getElementById('product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>Editar producto</button></div>

          <div class="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]"><div class="space-y-6"><section id="product-form" class="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)] sm:p-8"><h2 class="text-lg font-semibold">Información del producto</h2><p class="mt-1 text-sm text-muted">Actualiza los datos disponibles. Los cambios se simulan en memoria.</p>{#if product.licenseCount > 0}<div class="mt-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-5 text-amber-900"><svg class="mt-0.5 size-5 shrink-0 text-amber-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg><p><strong>El código está protegido.</strong> Este producto tiene licencias asociadas; el API no permite cambiar su código.</p></div>{/if}<div class="mt-7"><ProductForm product={product} isCodeLocked={product.licenseCount > 0} submitLabel="Guardar cambios" onCancel={() => onNavigate('/products')} onSubmit={(input) => updateProduct(product, input)} /></div></section>

            <section class="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)]"><div class="flex items-start justify-between gap-4"><div><h2 class="text-lg font-semibold">Licencias asociadas</h2><p class="mt-1 text-sm text-muted">Disponibles mediante <code class="text-xs">GET /products/{'{id}'}/licenses</code>.</p></div><span class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{product.licenseCount}</span></div>{#if product.licenseCount > 0}<div class="mt-5 divide-y divide-line rounded-xl border border-line"><div class="flex items-center justify-between p-4"><div><p class="text-sm font-medium">Licencias emitidas</p><p class="mt-1 text-xs text-muted">La integración de licencias será el siguiente módulo.</p></div><span class="text-sm font-semibold text-brand">{product.licenseCount}</span></div></div>{:else}<div class="mt-5 rounded-xl border border-dashed border-line bg-slate-50 p-5 text-sm text-muted">Este producto todavía no tiene licencias. Podrás emitir una desde aquí cuando el módulo esté disponible.</div>{/if}</section></div>

            <aside class="space-y-6"><section class="rounded-2xl border border-line bg-white p-5"><h2 class="text-sm font-semibold">Resumen</h2><dl class="mt-4 space-y-4 text-sm"><div><dt class="text-muted">Licencias asociadas</dt><dd class="mt-1 font-semibold text-ink">{product.licenseCount}</dd></div><div><dt class="text-muted">Última actualización</dt><dd class="mt-1 font-medium text-ink">{formatDate(product.updatedAt)}</dd></div><div><dt class="text-muted">Identificador</dt><dd class="mt-1 break-all font-mono text-xs text-ink">{product.id}</dd></div></dl></section><section class="rounded-2xl border border-rose-200 bg-rose-50/40 p-5"><h2 class="text-sm font-semibold text-rose-900">Zona de peligro</h2>{#if product.licenseCount > 0}<p class="mt-2 text-sm leading-5 text-rose-800">No se puede eliminar este producto porque tiene {product.licenseCount} licencias asociadas.</p><button type="button" class="mt-4 w-full cursor-not-allowed rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-sm font-semibold text-rose-300" disabled>Eliminar producto</button>{:else}<p class="mt-2 text-sm leading-5 text-rose-800">Esta acción eliminará el producto de forma permanente.</p><button type="button" class="mt-4 w-full rounded-xl border border-rose-300 bg-white px-3 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 focus-visible:ring-4 focus-visible:ring-rose-200 focus-visible:outline-none" onclick={() => openDelete(product)}>Eliminar producto</button>{/if}</section></aside></div></section>
      {:else}
        <section class="mx-auto max-w-xl rounded-2xl border border-line bg-white p-8 text-center"><h1 class="text-xl font-semibold">Producto no encontrado</h1><p class="mt-2 text-sm text-muted">Puede haber sido eliminado de esta sesión de demostración.</p><button type="button" class="mt-6 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white" onclick={() => onNavigate('/products')}>Volver a productos</button></section>
      {/if}
    </main>
  </div>

  {#if toast}<div class="fixed right-4 bottom-4 z-30 max-w-sm rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg" role="status">{toast}</div>{/if}
  {#if productToDelete}<div class="fixed inset-0 z-40 grid place-items-center bg-slate-950/35 p-4" role="presentation"><div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="delete-product-title"><div class="grid size-11 place-items-center rounded-full bg-rose-100 text-rose-700"><svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m-7 4v7m4-7v7M6 6l1 15h10l1-15"/></svg></div><h2 id="delete-product-title" class="mt-4 text-xl font-semibold">Eliminar {productToDelete.name}</h2><p class="mt-2 text-sm leading-6 text-muted">Esta acción no se puede deshacer. Confirma escribiendo el nombre exacto del producto.</p><label class="mt-5 block text-sm font-medium text-ink" for="delete-confirmation">Escribe <strong>{productToDelete.name}</strong></label><input id="delete-confirmation" class="mt-2 w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100" bind:value={deleteConfirmation} autocomplete="off" /><div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" class="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted hover:bg-slate-50" onclick={() => productToDelete = null}>Cancelar</button><button type="button" class="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40" disabled={deleteConfirmation !== productToDelete.name} onclick={confirmDelete}>Eliminar producto</button></div></div></div>{/if}
</div>
