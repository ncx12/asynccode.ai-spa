Wdrożyłem rozwiązanie dla zadania „Integracja Google Tag Manager (GTM-PZK28L6G) w aplikacji SFaaS”:

### Co zostało naprawione i dodane

1. **Wtyczka Vite `gtmTagManager` i konfiguracja środowiska** (`vite.config.ts`)

   - Dodano eksportowaną wtyczkę Vite `gtmTagManager(gtmId?: string)` z hookiem `transformIndexHtml`, która warunkowo wstrzykuje oficjalny bootstrap Google Tag Manager (inline `<script>` w `<head>` inicjalizujący `window.dataLayer` ze zdarzeniem `gtm.js` i asynchronicznie ładujący `gtm.js`) oraz fallback `<noscript>` z ukrytym `<iframe>` (`https://www.googletagmanager.com/ns.html?id=...`) na początku `<body>` (`body-prepend`).

   - Zastosowano ścisłą walidację identyfikatora kontenera wyrażeniem regularnym `/^GTM-[A-Z0-9]+$/i` (z przycinaniem białych znaków) — brak zmiennej lub nieprawidłowy format powoduje pominięcie iniekcji (brak znaczników i żądań do domen Google).

   - Przekonwertowano domyślny eksport w `vite.config.ts` na funkcję `defineConfig(({ mode }) => ...)` z odczytem zmiennej `VITE_GTM_CONTAINER_ID` przez `loadEnv(mode, process.cwd(), '')` i podpięto `gtmTagManager(gtmId)` obok `react()` oraz `staticRouteEntries()`.
