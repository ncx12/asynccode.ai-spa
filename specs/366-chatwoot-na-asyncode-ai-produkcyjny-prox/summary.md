Wdrożyłem rozwiązanie dla zadania „Chatwoot na asyncode.ai: produkcyjny proxy + priorytet same-origin w fetchConfig (fix CORS)”:

### Co zostało naprawione i dodane

1. **Identyfikacja odpowiedzi proxy w serwerze Node** (`server/chatwoot-config.mjs`, `tests/chatwoot-config-proxy.test.ts`)

   - Rozszerzono handler `GET /api/chatwoot/config` o nagłówek `X-Chatwoot-Proxy: 1` (również przy statusie `502`), przy zachowaniu limitu upstreamu 5 s, stałej ścieżki `/api/integrations/chatwoot/config?surface=marketing`, nagłówka `Cache-Control: no-store`, blokady przekierowań oraz `405` z `Allow: GET` dla metod innych niż `GET`.
   - Pokryto testami jednostkowymi m.in. poprawne `200`, upstreamowe `404`/`405` z nagłówkiem proxy, brak przekazywania `Set-Cookie`, timeout i `502` po zerwaniu połączenia.

2. **Priorytet same-origin i diagnostyka w kliencie Chatwoot** (`src/lib/chatwoot.ts`, `tests/chatwoot-consent.test.tsx`)

   - Zmieniono kolejność pobierania konfiguracji w `fetchConfig`: klient najpierw odpytuje same-origin `/api/chatwoot/config` (`credentials: 'omit'`, `cache: 'no-store'`), a jednokrotny fallback na cross-origin (`VITE_SFAAS_ORIGIN` / `https://panel.asyncode.ai`) uruchamia wyłącznie przy niedostępności lokalnej trasy (błąd sieci, brak nagłówka `X-Chatwoot-Proxy: 1` na `404`/`405` lub odpowiedź SPA `text/html`).
   - Dodano wspólny limit czasu 6 s sprzężony z sygnałem cofnięcia zgody (`AbortController` z pełnym cleanupem) oraz lekkie logowanie `console.debug` ograniczone wyłącznie do `import.meta.env.DEV` bez ujawniania tokenów ani treści konfiguracji.
   - Zachowano bez zmian UI banera zgody, atrybut `data-chatwoot-visible` oraz obsługę `prefers-reduced-motion`.

3. **Produkcyjna konfiguracja nginx, systemd i testy smoke** (`deploy/nginx/chatwoot-config.conf`, `deploy/systemd/asyncode-chatwoot-config.service`, `README.md`, `tests/chatwoot-nginx-smoke.sh`)

   - Dodano gotowy fragment nginx `deploy/nginx/chatwoot-config.conf` z dokładnym `location = /api/chatwoot/config` kierującym ruch do `127.0.0.1:8787`, wyłączonym `proxy_cache` i `proxy_intercept_errors`, `proxy_read_timeout 7s`, czyszczeniem `Cookie`/`Authorization` oraz pojedynczym `Cache-Control: no-store` (`proxy_hide_header Cache-Control` + `add_header Cache-Control "no-store" always`) działającym także dla `502` generowanego przez nginx przy wyłączonej usłudze Node.
   - Dodano jednostkę `deploy/systemd/asyncode-chatwoot-config.service` uruchamianą jako nieuprzywilejowany użytkownik `www-data` z `SFAAS_ORIGIN=https://panel.asyncode.ai`, `PORT=8787` i automatycznym restartem po awarii (`Restart=on-failure`).
   - Zaktualizowano `README.md` o pełną procedurę CLI instalacji, startu usługi, weryfikacji vhosta (`nginx -t`), przeładowania, zewnętrznego smoke checku (bez wypisywania konfiguracji/tokenu), lokalnego testu oraz wycofania zmian.
   - Dodano skrypt `tests/chatwoot-nginx-smoke.sh` uruchamiający lokalny fixture upstream, rzeczywisty proces `server/chatwoot-config.mjs` oraz tymczasowy nginx z rzeczywistym fragmentem `deploy/nginx/chatwoot-config.conf` i SPA fallbackiem; zweryfikowano pozytywnie `GET 200`, awarię upstreamu (`502` z `X-Chatwoot-Proxy: 1`), metodę `POST` (`405` z `Allow: GET`), routing SPA (`/` i `/privacy`) oraz nieaktywną usługę Node (`502` z nginx z pojedynczym `Cache-Control: no-store`), ze sprzątaniem procesów i plików tymczasowych.
   - Potwierdzono pełną bramkę weryfikacji CLI: `systemd-analyze verify`, `bash tests/chatwoot-nginx-smoke.sh`, `npm run typecheck`, `npm test` (22 pliki, 343 testy) oraz `npm run build`.
