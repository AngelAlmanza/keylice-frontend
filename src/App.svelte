<script lang="ts">
  import { onMount } from "svelte";
  import { QueryClientProvider } from "@tanstack/svelte-query";
  import HomePage from "./features/home/HomePage.svelte";
  import LoginPage from "./features/auth/LoginPage.svelte";
  import AdminLayout from "@app/layouts/AdminLayout.svelte";
  import ProductsListPage from "@features/products/pages/ProductsListPage.svelte";
  import ProductCreatePage from "@features/products/pages/ProductCreatePage.svelte";
  import ProductDetailPage from "@features/products/pages/ProductDetailPage.svelte";
  import LicensesPage from "./features/licenses/LicensesPage.svelte";
  import ActivationsPage from "./features/activations/ActivationsPage.svelte";
  import { getInitialRoute, navigate, type AppRoute } from "@app/routes";
  import {
    clearTemporarySession,
    createTemporarySession,
  } from "@lib/auth/session";
  import { queryClient } from "@lib/query/client";
  import ToastViewport from "@lib/components/ui/ToastViewport.svelte";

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
  {:else if currentRoute.startsWith("/licenses")}
    <LicensesPage
      route={currentRoute}
      onNavigate={goTo}
      onLogout={handleLogout}
    />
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
