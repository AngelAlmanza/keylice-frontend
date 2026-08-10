<script lang="ts">
  interface Props {
    onLogin: () => void | Promise<void>
    errorMessage?: string
  }

  let { onLogin, errorMessage }: Props = $props()
</script>

<svelte:head>
  <title>Iniciar sesión | Keylice</title>
  <meta name="description" content="Acceso al panel administrativo de Keylice." />
</svelte:head>

<main class="min-h-svh bg-canvas p-4 sm:p-6 lg:p-8">
  <div class="mx-auto grid min-h-[calc(100svh-2rem)] max-w-360 overflow-hidden rounded-2xl bg-surface shadow-[0_24px_70px_rgba(26,45,77,0.10)] sm:min-h-[calc(100svh-3rem)] lg:grid-cols-[1.06fr_0.94fr]">
    <section class="relative hidden overflow-hidden bg-[#122349] px-12 py-14 text-white lg:flex lg:flex-col">
      <div class="absolute inset-0 opacity-30" aria-hidden="true">
        <div class="absolute -left-28 top-24 size-96 rounded-full bg-[#2877ff] blur-3xl"></div>
        <div class="absolute -bottom-36 right-2 size-120 rounded-full border-72 border-[#2958b0]"></div>
      </div>

      <div class="relative flex items-center gap-3 text-lg font-semibold tracking-tight">
        <span class="grid size-9 place-items-center rounded-xl bg-white text-xl font-bold text-brand">K</span>
        Keylice
      </div>

      <div class="relative my-auto max-w-lg pb-12">
        <p class="mb-5 text-sm font-semibold tracking-[0.16em] text-blue-200 uppercase">Administración de licencias</p>
        <h1 class="text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">Todo el control de tus productos, en un solo lugar.</h1>
        <p class="mt-6 max-w-md text-base leading-7 text-blue-100">Gestiona licencias y activaciones de forma simple, segura y clara.</p>
      </div>

      <p class="relative text-sm text-blue-200">© {new Date().getFullYear()} Keylice. Todos los derechos reservados.</p>
    </section>

    <section class="flex min-h-[calc(100svh-2rem)] items-center justify-center px-5 py-12 sm:min-h-[calc(100svh-3rem)] sm:px-10 lg:min-h-0 lg:px-16 xl:px-24">
      <div class="w-full max-w-97.5">
        <div class="mb-12 lg:hidden">
          <div class="flex items-center gap-3 text-lg font-semibold tracking-tight text-ink">
            <span class="grid size-9 place-items-center rounded-xl bg-brand text-xl font-bold text-white">K</span>
            Keylice
          </div>
        </div>

        <div>
          <p class="text-sm font-medium text-brand">Panel administrativo</p>
          <h1 class="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-[2rem]">Bienvenido de vuelta</h1>
          <p class="mt-3 text-base leading-6 text-muted">Inicia sesión para administrar productos, licencias y activaciones.</p>
        </div>

        <button
          type="button"
          class="mt-9 flex w-full items-center justify-center gap-3 rounded-xl bg-brand px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark focus-visible:ring-4 focus-visible:ring-brand/25 focus-visible:outline-none active:translate-y-px"
          onclick={onLogin}
        >
          <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <path d="m10 17 5-5-5-5M15 12H3" />
          </svg>
          Iniciar sesión
        </button>

        <p class="mt-6 text-center text-sm leading-6 text-muted">Serás redirigido al acceso seguro de Keylice.</p>

        {#if errorMessage}
          <p class="mt-4 rounded-lg bg-red-50 px-3 py-2 text-center text-sm text-red-700" role="alert">
            {errorMessage}
          </p>
        {/if}

        <div class="mt-10 border-t border-line pt-6 text-center text-xs leading-5 text-muted">
          Este panel es de uso exclusivo para administradores autorizados.
        </div>
      </div>
    </section>
  </div>
</main>
