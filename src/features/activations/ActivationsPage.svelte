<script lang="ts">
  interface Activation {
    id: string
    licenseId: string
    productName: string
    deviceName: string
    deviceFingerprint: string
    status: 'ACTIVE' | 'INACTIVE'
    activatedAt: string
    lastValidationAt: string
    deactivatedAt?: string
  }

  interface Props {
    route: string
    onNavigate: (route: string) => void
    onLogout: () => void
  }

  let { route, onNavigate, onLogout }: Props = $props()
  let activations = $state<Activation[]>([
    { id: 'act-pos-01', licenseId: 'lic-pos-01', productName: 'Keylice POS', deviceName: 'Caja principal · Windows 11', deviceFingerprint: 'e9c2f1a0-7c8b-45dd-9f1f-7a0e3ad1c68b', status: 'ACTIVE', activatedAt: '2026-07-11T15:20:00.000Z', lastValidationAt: '2026-08-01T17:15:00.000Z' },
    { id: 'act-pos-02', licenseId: 'lic-pos-01', productName: 'Keylice POS', deviceName: 'Terminal de respaldo · Windows 11', deviceFingerprint: '2ba71c09-36e7-4dc1-8db7-951c06a4e516', status: 'INACTIVE', activatedAt: '2026-07-12T11:10:00.000Z', lastValidationAt: '2026-07-19T12:00:00.000Z', deactivatedAt: '2026-07-19T12:05:00.000Z' },
    { id: 'act-cafe-01', licenseId: 'lic-cafe-01', productName: 'Café Control', deviceName: 'Mostrador · macOS', deviceFingerprint: 'ca5c926e-9bcb-4d01-b773-259399c4dbe5', status: 'INACTIVE', activatedAt: '2026-06-16T13:10:00.000Z', lastValidationAt: '2026-07-20T12:00:00.000Z', deactivatedAt: '2026-07-20T13:05:00.000Z' },
  ])
  let pendingDeactivation = $state<Activation | null>(null)
  let toast = $state<string | null>(null)

  function activationIdFromRoute() { return route.split('/')[2] }
  function currentActivation() { return activations.find((activation) => activation.id === activationIdFromRoute()) }
  function formatDate(value: string) { return new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value)) }
  function showToast(message: string) { toast = message; window.setTimeout(() => { if (toast === message) toast = null }, 3200) }
  function deactivate(activation: Activation) {
    activations = activations.map((item) => item.id === activation.id ? { ...item, status: 'INACTIVE', deactivatedAt: new Date().toISOString() } : item)
    pendingDeactivation = null
    showToast('Activación desactivada localmente.')
  }
</script>

<svelte:head><title>Activación | Keylice</title></svelte:head>

<div class="min-h-svh bg-canvas text-ink">
  <header class="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur"><div class="mx-auto flex h-16 max-w-360 items-center justify-between px-4 sm:px-6 lg:px-8"><button type="button" class="flex items-center gap-3 text-lg font-semibold tracking-tight" onclick={() => onNavigate('/')}><span class="grid size-9 place-items-center rounded-xl bg-brand text-xl font-bold text-white">K</span>Keylice</button><div class="flex items-center gap-3"><span class="hidden text-sm text-muted sm:block">Administrador</span><button type="button" class="grid size-9 place-items-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600" aria-label="Abrir menú de administrador">A</button><button type="button" class="hidden text-sm font-medium text-muted hover:text-ink sm:block" onclick={onLogout}>Cerrar sesión</button></div></div></header>
  <main class="mx-auto max-w-5xl px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
    {#if currentActivation()}
      {@const activation = currentActivation()!}
      <button type="button" class="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-ink" onclick={() => onNavigate(`/licenses/${activation.licenseId}`)}><span aria-hidden="true">←</span>Volver a la licencia</button>
      <section class="mt-6"><div class="flex flex-col justify-between gap-5 border-b border-line pb-6 sm:flex-row sm:items-start"><div><p class="text-sm font-medium text-brand">Activación</p><h1 class="mt-1 text-3xl font-semibold tracking-tight">{activation.deviceName}</h1><p class="mt-2 font-mono text-xs text-muted">{activation.id}</p></div><span class="inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold {activation.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}"><span class="size-1.5 rounded-full {activation.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-400'}"></span>{activation.status === 'ACTIVE' ? 'Activa' : 'Inactiva'}</span></div>
      <div class="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]"><div class="space-y-6"><section class="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)] sm:p-8"><h2 class="text-lg font-semibold">Información del dispositivo</h2><dl class="mt-6 divide-y divide-line rounded-xl border border-line"><div class="grid gap-1 p-4 sm:grid-cols-[10rem_1fr]"><dt class="text-sm text-muted">Nombre</dt><dd class="text-sm font-medium">{activation.deviceName}</dd></div><div class="grid gap-1 p-4 sm:grid-cols-[10rem_1fr]"><dt class="text-sm text-muted">Fingerprint</dt><dd class="break-all font-mono text-xs leading-5 text-ink">{activation.deviceFingerprint}</dd></div><div class="grid gap-1 p-4 sm:grid-cols-[10rem_1fr]"><dt class="text-sm text-muted">Activada el</dt><dd class="text-sm font-medium">{formatDate(activation.activatedAt)}</dd></div><div class="grid gap-1 p-4 sm:grid-cols-[10rem_1fr]"><dt class="text-sm text-muted">Última validación</dt><dd class="text-sm font-medium">{formatDate(activation.lastValidationAt)}</dd></div>{#if activation.deactivatedAt}<div class="grid gap-1 p-4 sm:grid-cols-[10rem_1fr]"><dt class="text-sm text-muted">Desactivada el</dt><dd class="text-sm font-medium">{formatDate(activation.deactivatedAt)}</dd></div>{/if}</dl></section>
      <section class="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_34px_rgba(26,45,77,0.05)]"><h2 class="text-lg font-semibold">Licencia asociada</h2><p class="mt-1 text-sm text-muted">Esta activación consume un cupo de la licencia.</p><div class="mt-5 flex items-center justify-between rounded-xl border border-line p-4"><div><p class="text-sm font-semibold">{activation.productName}</p><p class="mt-1 font-mono text-xs text-muted">{activation.licenseId}</p></div><button type="button" class="rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-blue-50" onclick={() => onNavigate(`/licenses/${activation.licenseId}`)}>Ver licencia</button></div></section></div>
      <aside><section class="rounded-2xl border border-rose-200 bg-rose-50/40 p-5"><h2 class="text-sm font-semibold text-rose-900">Acción de seguridad</h2>{#if activation.status === 'ACTIVE'}<p class="mt-2 text-sm leading-5 text-rose-800">Desactivar este dispositivo libera una activación y no borra su historial.</p><button type="button" class="mt-5 w-full rounded-xl border border-rose-300 bg-white px-3 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 focus-visible:ring-4 focus-visible:ring-rose-200 focus-visible:outline-none" onclick={() => pendingDeactivation = activation}>Desactivar dispositivo</button>{:else}<p class="mt-2 text-sm leading-5 text-rose-800">Este dispositivo ya está inactivo. El API trata otra desactivación como una operación sin cambios.</p><button type="button" class="mt-5 w-full cursor-not-allowed rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-sm font-semibold text-rose-300" disabled>Dispositivo desactivado</button>{/if}</section></aside></div></section>
    {:else}
      <section class="rounded-2xl border border-line bg-white p-8 text-center"><h1 class="text-xl font-semibold">Activación no encontrada</h1><p class="mt-2 text-sm text-muted">Puede que ya no exista en esta sesión de demostración.</p><button type="button" class="mt-6 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white" onclick={() => onNavigate('/licenses')}>Ir a licencias</button></section>
    {/if}
  </main>
  {#if pendingDeactivation}<div class="fixed inset-0 z-40 grid place-items-center bg-slate-950/35 p-4"><div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="deactivate-title"><div class="grid size-11 place-items-center rounded-full bg-amber-100 text-amber-700"><svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5M12 16h.01"/></svg></div><h2 id="deactivate-title" class="mt-4 text-xl font-semibold">Desactivar este dispositivo</h2><p class="mt-2 text-sm leading-6 text-muted">{pendingDeactivation.deviceName} dejará de usar la licencia. Esta acción libera un cupo y conserva el historial.</p><div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" class="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted hover:bg-slate-50" onclick={() => pendingDeactivation = null}>Cancelar</button><button type="button" class="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700" onclick={() => deactivate(pendingDeactivation!)}>Desactivar dispositivo</button></div></div></div>{/if}
  {#if toast}<div class="fixed right-4 bottom-4 z-30 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg" role="status">{toast}</div>{/if}
</div>
