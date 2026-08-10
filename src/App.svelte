<script lang="ts">
  import AdminLayout from "@app/layouts/AdminLayout.svelte";
  import {
    AUTH_CALLBACK_ROUTE,
    getInitialRoute,
    navigate,
    type AppRoute,
  } from "@app/routes";
  import LicenseCreatePage from "@features/licenses/pages/LicenseCreatePage.svelte";
  import LicenseDetailPage from "@features/licenses/pages/LicenseDetailPage.svelte";
  import LicensesListPage from "@features/licenses/pages/LicensesListPage.svelte";
  import ProductCreatePage from "@features/products/pages/ProductCreatePage.svelte";
  import ProductDetailPage from "@features/products/pages/ProductDetailPage.svelte";
  import ProductsListPage from "@features/products/pages/ProductsListPage.svelte";
  import { completeLogin, logout, startLogin } from "@lib/auth/cognito";
  import { clearSession } from "@lib/auth/session";
  import ToastViewport from "@lib/components/ui/ToastViewport.svelte";
  import { queryClient } from "@lib/query/client";
  import { QueryClientProvider } from "@tanstack/svelte-query";
  import { onMount } from "svelte";
  import LoginPage from "./features/auth/LoginPage.svelte";
  import HomePage from "./features/home/HomePage.svelte";

  let currentRoute: AppRoute = getInitialRoute();
  let authenticationError = "";
  let completingLogin = currentRoute === AUTH_CALLBACK_ROUTE;

  function goTo(route: AppRoute, replace = false) {
    currentRoute = navigate(route, replace);
  }

  async function handleLogin() {
    authenticationError = "";
    try {
      await startLogin();
    } catch (error) {
      authenticationError =
        error instanceof Error
          ? error.message
          : "No se pudo iniciar el proceso de autenticación.";
    }
  }

  function handleLogout() {
    try {
      logout();
    } catch {
      clearSession();
      goTo("/login", true);
    }
  }

  onMount(() => {
    const completeCallback = async () => {
      if (currentRoute !== AUTH_CALLBACK_ROUTE) return;
      try {
        await completeLogin();
        goTo("/products", true);
      } catch (error) {
        authenticationError =
          error instanceof Error
            ? error.message
            : "No se pudo completar el inicio de sesión.";
        goTo("/login", true);
      } finally {
        completingLogin = false;
      }
    };

    const handlePopState = () => {
      currentRoute = getInitialRoute();
    };
    const handleSessionExpired = () => {
      authenticationError = "Tu sesión venció. Inicia sesión nuevamente.";
      goTo("/login", true);
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("keylice:auth-expired", handleSessionExpired);
    void completeCallback();
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("keylice:auth-expired", handleSessionExpired);
    };
  });
</script>

<QueryClientProvider client={queryClient}>
  {#if completingLogin}
    <main class="grid min-h-svh place-items-center bg-canvas p-6 text-center text-muted">
      Validando tu inicio de sesión…
    </main>
  {:else if currentRoute === "/login"}
    <LoginPage onLogin={handleLogin} errorMessage={authenticationError} />
  {:else if currentRoute === "/products"}
    <AdminLayout
      activeSection="products"
      onNavigate={goTo}
      onLogout={handleLogout}
    >
      <ProductsListPage onNavigate={goTo} />
    </AdminLayout>
  {:else if currentRoute === "/products/new"}
    <AdminLayout
      activeSection="products"
      onNavigate={goTo}
      onLogout={handleLogout}
    >
      <ProductCreatePage onNavigate={goTo} />
    </AdminLayout>
  {:else if /^\/products\/[^/]+$/.test(currentRoute)}
    {@const productId = currentRoute.split("/")[2]}
    <AdminLayout
      activeSection="products"
      onNavigate={goTo}
      onLogout={handleLogout}
    >
      <ProductDetailPage {productId} onNavigate={goTo} />
    </AdminLayout>
  {:else if currentRoute === "/licenses"}
    <AdminLayout
      activeSection="licenses"
      onNavigate={goTo}
      onLogout={handleLogout}
    >
      <LicensesListPage onNavigate={goTo} />
    </AdminLayout>
  {:else if currentRoute === "/licenses/new"}
    <AdminLayout
      activeSection="licenses"
      onNavigate={goTo}
      onLogout={handleLogout}
    >
      <LicenseCreatePage onNavigate={goTo} />
    </AdminLayout>
  {:else if /^\/licenses\/[^/]+$/.test(currentRoute)}
    {@const licenseId = currentRoute.split("/")[2]}
    <AdminLayout
      activeSection="licenses"
      onNavigate={goTo}
      onLogout={handleLogout}
    >
      <LicenseDetailPage {licenseId} onNavigate={goTo} />
    </AdminLayout>
  {:else}
    <HomePage onProducts={() => goTo("/products")} onLogout={handleLogout} />
  {/if}
  <ToastViewport />
</QueryClientProvider>
