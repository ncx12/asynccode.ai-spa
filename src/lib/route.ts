export type AppRoute = 'home' | 'terms' | 'privacy';

export type LegalRoute = Exclude<AppRoute, 'home'>;

const ROUTES_BY_PATH: Readonly<Record<string, LegalRoute>> = {
  '/terms': 'terms',
  '/privacy': 'privacy',
};

/**
 * Maps `window.location.pathname` to a top-level SPA route.
 * Trailing slashes and letter case are ignored; unknown paths fall back to `home`.
 * Keep in sync with the static route entries emitted by `vite.config.ts`.
 */
export function resolveRoute(pathname: string): AppRoute {
  const normalized = pathname.trim().toLowerCase().replace(/\/+$/, '');

  return ROUTES_BY_PATH[normalized] ?? 'home';
}
