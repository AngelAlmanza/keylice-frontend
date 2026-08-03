<script lang="ts">
  import AdminLayout from "@app/layouts/AdminLayout.svelte";
  import { getInitialRoute, navigate, type AppRoute } from "@app/routes";
  import LicenseCreatePage from "@features/licenses/pages/LicenseCreatePage.svelte";
  import LicenseDetailPage from "@features/licenses/pages/LicenseDetailPage.svelte";
  import LicensesListPage from "@features/licenses/pages/LicensesListPage.svelte";
  import ProductCreatePage from "@features/products/pages/ProductCreatePage.svelte";
  import ProductDetailPage from "@features/products/pages/ProductDetailPage.svelte";
  import ProductsListPage from "@features/products/pages/ProductsListPage.svelte";
  import {
    clearTemporarySession,
    createTemporarySession,
  } from "@lib/auth/session";
  import ToastViewport from "@lib/components/ui/ToastViewport.svelte";
  import { queryClient } from "@lib/query/client";
  import { QueryClientProvider } from "@tanstack/svelte-query";
  import { onMount } from "svelte";
  import ActivationsPage from "./features/activations/ActivationsPage.svelte";
  import LoginPage from "./features/auth/LoginPage.svelte";
  import HomePage from "./features/home/HomePage.svelte";

  let currentRoute: AppRoute = getInitialRoute();

  function goTo(route: AppRoute, replace = false) {
    currentRoute = navigate(route, replace);
  }

  function handleLogin() {
    createTemporarySession();
    goTo("/", true);
  }

  function handleLogout() {
    clearTemporarySession();
    goTo("/login", true);
  }

  onMount(() => {
    const handlePopState = () => {
      currentRoute = getInitialRoute();
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  });
</script>

<QueryClientProvider client={queryClient}>
  {#if currentRoute === "/login"}
    <LoginPage onLogin={handleLogin} />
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
  {:else if currentRoute.startsWith("/activations")}
    <ActivationsPage
      route={currentRoute}
      onNavigate={goTo}
      onLogout={handleLogout}
    />
  {:else}
    <HomePage onProducts={() => goTo("/products")} onLogout={handleLogout} />
  {/if}
  <ToastViewport />
</QueryClientProvider>
