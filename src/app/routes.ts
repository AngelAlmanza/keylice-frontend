import { hasTemporarySession } from '../lib/auth/session'

export type AppRoute = '/' | '/login'

function resolveRoute(pathname: string): AppRoute {
  if (pathname === '/') {
    return hasTemporarySession() ? '/' : '/login'
  }

  return hasTemporarySession() ? '/' : '/login'
}

export function getInitialRoute(): AppRoute {
  const route = resolveRoute(window.location.pathname)

  if (window.location.pathname !== route) {
    window.history.replaceState(null, '', route)
  }

  return route
}

export function navigate(route: AppRoute, replace = false): AppRoute {
  const guardedRoute = resolveRoute(route)
  window.history[replace ? 'replaceState' : 'pushState'](null, '', guardedRoute)
  return guardedRoute
}
