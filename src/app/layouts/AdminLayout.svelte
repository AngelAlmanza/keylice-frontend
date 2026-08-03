<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    activeSection: "products" | "licenses";
    onNavigate: (route: string) => void;
    onLogout: () => void;
    children: Snippet;
  }

  let { activeSection, onNavigate, onLogout, children }: Props = $props();
</script>

<div class="min-h-svh bg-canvas text-ink">
  <header
    class="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur"
  >
    <div
      class="mx-auto flex h-16 max-w-360 items-center justify-between px-4 sm:px-6 lg:px-8"
    >
      <button
        type="button"
        class="flex items-center gap-3 text-lg font-semibold tracking-tight"
        onclick={() => onNavigate("/")}
      >
        <span
          class="grid size-9 place-items-center rounded-xl bg-brand text-xl font-bold text-white"
        >
          K
        </span>
        Keylice
      </button>
      <button
        type="button"
        class="text-sm font-medium text-muted hover:text-ink"
        onclick={onLogout}
      >
        Cerrar sesión
      </button>
    </div>
  </header>

  <div class="mx-auto flex max-w-360">
    <aside
      class="sticky top-16 hidden h-[calc(100svh-4rem)] w-60 shrink-0 border-r border-line bg-white px-4 py-6 lg:block"
    >
      <p class="px-3 text-xs font-semibold tracking-wider text-muted uppercase">
        Administración
      </p>
      <nav class="mt-3 space-y-1" aria-label="Navegación principal">
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition {activeSection ===
          'products'
            ? 'bg-blue-50 font-semibold text-brand'
            : 'text-muted hover:bg-slate-50 hover:text-ink'}"
          onclick={() => onNavigate("/products")}
        >
          Productos
        </button>
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition {activeSection ===
          'licenses'
            ? 'bg-blue-50 font-semibold text-brand'
            : 'text-muted hover:bg-slate-50 hover:text-ink'}"
          onclick={() => onNavigate("/licenses")}
        >
          Licencias
        </button>
      </nav>
    </aside>

    <main class="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
      {@render children()}
    </main>
  </div>
</div>
