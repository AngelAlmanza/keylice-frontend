<script lang="ts">
  interface Props {
    onProducts: () => void
    onLogout: () => void
  }

  let { onProducts, onLogout }: Props = $props()
</script>

<svelte:head>
  <title>Inicio | Keylice</title>
</svelte:head>

<main class="grid min-h-svh place-items-center bg-canvas p-6">
  <section class="w-full max-w-lg rounded-2xl border border-line bg-surface p-8 shadow-[0_18px_50px_rgba(26,45,77,0.08)] sm:p-10">
    <div class="flex items-center gap-3 text-lg font-semibold tracking-tight text-ink">
      <span class="grid size-9 place-items-center rounded-xl bg-brand text-xl font-bold text-white">K</span>
      Keylice
    </div>

    <p class="mt-10 text-sm font-medium text-brand">Sesión temporal activa</p>
    <h1 class="mt-3 text-3xl font-semibold tracking-tight text-ink">Panel administrativo</h1>
    <p class="mt-3 leading-6 text-muted">Esta es la raíz protegida. El primer módulo disponible es la administración de productos.</p>

    <div class="mt-8 flex flex-wrap gap-3">
      <button type="button" class="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none" onclick={onProducts}>Ver productos</button>
      <button type="button" class="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-[#cbd5e1] hover:bg-[#f8fafc] focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none" onclick={onLogout}>Cerrar sesión</button>
    </div>
  </section>
</main>
