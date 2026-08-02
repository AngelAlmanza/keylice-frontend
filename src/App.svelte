<script lang="ts">
  import { onMount } from "svelte";
  import { QueryClientProvider } from "@tanstack/svelte-query";
  import HomePage from "./features/home/HomePage.svelte";
  import LoginPage from "./features/auth/LoginPage.svelte";
  import ProductsPage from "./features/products/ProductsPage.svelte";
  import LicensesPage from "./features/licenses/LicensesPage.svelte";
  import ActivationsPage from "./features/activations/ActivationsPage.svelte";
  import { getInitialRoute, navigate, type AppRoute } from "./app/routes";
  import {
    clearTemporarySession,
    createTemporarySession,
  } from "./lib/auth/session";
  import { queryClient } from "./lib/query/client";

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
  {:else if currentRoute.startsWith("/products")}
    <ProductsPage
      route={currentRoute}
      onNavigate={goTo}
      onLogout={handleLogout}
    />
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
</QueryClientProvider>
