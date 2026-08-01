import { hasTemporarySession } from "../lib/auth/session";

export type AppRoute = string;

function isKnownProtectedRoute(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/products" ||
    pathname === "/products/new" ||
    /^\/products\/[^/]+$/.test(pathname) ||
    pathname === "/licenses" ||
    pathname === "/licenses/new" ||
    /^\/licenses\/[^/]+$/.test(pathname) ||
    /^\/activations\/[^/]+$/.test(pathname)
  );
}

function resolveRoute(pathname: string): AppRoute {
  if (!hasTemporarySession()) {
    return "/login";
  }

  return isKnownProtectedRoute(pathname) ? pathname : "/products";
}

export function getInitialRoute(): AppRoute {
  const route = resolveRoute(window.location.pathname);

  if (window.location.pathname !== route) {
    window.history.replaceState(null, "", route);
  }

  return route;
}

export function navigate(route: AppRoute, replace = false): AppRoute {
  const guardedRoute = resolveRoute(route);
  window.history[replace ? "replaceState" : "pushState"](
    null,
    "",
    guardedRoute,
  );
  return guardedRoute;
}
