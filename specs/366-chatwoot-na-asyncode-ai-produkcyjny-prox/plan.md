# Plan implementacji — produkcyjne proxy Chatwoot

## Kontekst techniczny i Code Graph

- `server/chatwoot-config.mjs` (47 linii) już obsługuje dokładną trasę oraz metodę GET i udostępnia zarówno handler Node HTTP, jak i proces na loopback. Zachowuje status, treść i `Content-Type`, wymusza `no-store`, nie podąża za przekierowaniami, ma limit upstreamu 5 s i zwraca 502 przy błędzie transportu lub odczytu.
- `src/lib/chatwoot.ts` (120 linii) zaczyna obecnie od SFaaS, z fallbackiem na proxy tylko po odrzuceniu fetch. Ten sam moduł waliduje konfigurację, ładuje SDK i steruje widocznością.
- Jedyny konsument aktywacji, `src/App.tsx` (226 linii, 8 konsumentów w grafie), wywołuje `activateChatwoot` po zgodzie. Regresje obejmują też `src/hooks/useCookieConsent.ts`, `src/components/CookieConsentBanner.tsx` i regułę widoczności w `src/styles/cookie-consent.css`. Kontrakt ich wywołań i stanów pozostaje bez zmian.
- `vite.config.ts` (43 linie) buduje statyczne `dist`. `README.md` dokumentuje nginx i proces loopback. Publiczny GET na trasie docelowej zwrócił podczas analizy `200 text/html` z nginx, zgodnie z zachowaniem fallbacku SPA. Bieżąca konfiguracja vhosta pozostaje poza repozytorium.
- Weryfikacja używa istniejących Vitest, jsdom i Node HTTP oraz binariów nginx i systemd do walidacji wdrożenia. Brak zmian w zależnościach npm i warstwie danych.

## Decyzje i kontrakty

### FR-001 — Produkcyjna trasa

Użyć wzorca nginx z `README.md` i istniejącego procesu Node zamiast dodawać runtime dostawcy. Umieścić dokładne `location = /api/chatwoot/config` w `deploy/nginx/chatwoot-config.conf` do włączenia w vhoście HTTPS asyncode.ai. Przekazywać do `127.0.0.1:8787`, z wyłączonym buforowaniem cache oraz przechwytywaniem odpowiedzi błędnych. Limit odczytu nginx ustawić powyżej 5 s. Zachować odpowiedź 502 także przy niedostępności procesu, z `Cache-Control: no-store` bez zdublowania go na odpowiedzi z Node.

W `deploy/systemd/asyncode-chatwoot-config.service` opisać proces działający jako nieuprzywilejowany użytkownik z restartem po awarii, `SFAAS_ORIGIN=https://panel.asyncode.ai` i `PORT=8787`. Przyjąć stały katalog instalacji ze skopiowanym istniejącym handlerem i ścieżkę do Node zgodną z instrukcją wydania.

Zachować dotychczasowy kontrakt serwera: upstreamowe odpowiedzi HTTP zachowują status, treść i `Content-Type` (gdy dostępny). Status 502 oznacza brak kompletnej odpowiedzi HTTP z upstreamu albo brak połączenia z lokalnym procesem. Jawna lista nagłówków obejmuje `Content-Type` i lokalne `Cache-Control: no-store`. Nginx ma zachować tę semantykę. Wykluczone jest przekazywanie `Set-Cookie`, `Location`, nagłówków CORS oraz nagłówków transportowych upstreamu, które mogą stać się niepoprawne po odczycie treści. Zostawić stały upstreamowy path i query `/api/integrations/chatwoot/config?surface=marketing`, niezależne od wejściowego query. Metoda inna niż GET zwraca 405 z `Allow: GET`.

### FR-002–004 — Klient

- Pierwszy GET kierować do `/api/chatwoot/config`. Dla odpowiedzi o statusie 200 przetwarzać JSON istniejącym `parseConfig`. Fallback uruchamiać raz po błędzie transportu fetch, statusie 404 lub 405 albo po 200 z `Content-Type: text/html` oznaczającym stronę SPA. Gdy same-origin zwraca 502, inne statusy błędu albo niepoprawną lub wyłączoną konfigurację JSON, zakończyć bez SDK. Proxy przekazuje statusy upstreamu, więc 404/405 z upstreamu odróżnić od braku lokalnej trasy za pomocą jawnego nagłówka `X-Chatwoot-Proxy: 1` ustawianego przez handler dla obsługiwanej ścieżki. Odpowiedź oznaczona tym nagłówkiem nigdy nie kwalifikuje się do fallbacku na podstawie statusu ani typu treści.
- Także odpowiedź fallbacku musi mieć status 200 i przejść istniejącą walidację. Użyć istniejącego `VITE_SFAAS_ORIGIN` z domyślnym panelem dla fallbacku i istniejących opcji `credentials: 'omit'` oraz `cache: 'no-store'` dla obu prób. Objąć fetch i odczyt JSON wspólnym limitem 6 s, który pozwala odebrać upstreamowe 502 generowane po 5 s. Połączyć lokalny `AbortController` z sygnałem zgody i posprzątać listener oraz timer w `finally`. Po anulowaniu lub przekroczeniu limitu nie uruchamiać fallbacku ani SDK. Limit 6 s dotyczy awarii konfiguracji. Próg akceptacji poniżej 3 s dotyczy zdrowego uruchomienia.
- Użyć `import.meta.env.DEV` dla `console.debug` i stałych komunikatów o próbie, fallbacku oraz wyniku. Zachować istniejące ładowanie SDK, stan gotowości i cleanup zgody.

## Ekspozycja regresji i bramki

Reuse-first obejmuje istniejący proces Node, handler, walidator i testy. Natywne API obsługuje anulowanie i timeout. Nowe pliki są ograniczone do konfiguracji produkcyjnej i sprawdzianu routingu. Żaden zmieniany moduł źródłowy nie zbliża się do progu 800 linii. Zmiany zostają w granicach FR-001–004 zgodnie z konstytucją projektu.

Testy aplikacji mają sprawdzić konsumenta w `App` przez publiczny przepływ zgody z mockami konfiguracji i SDK, w tym StrictMode, cofnięcie zgody, widoczność po gotowości, produkcyjne wyciszenie diagnostyki i ograniczony ruch. Testy proxy użyją lokalnego upstreamu do sprawdzenia trasowania, kontraktu HTTP, timeoutu i braku danych uwierzytelniających. Test wdrożeniowy sprawdzi rzeczywisty fragment nginx z atrapą upstreamu. Bramki kodu to `npm run typecheck`, `npm test` i `npm run build`.

## Wydanie i odbiór

W etapie wydania operator hosta instaluje handler i jednostkę, uruchamia usługę oraz włącza fragment w vhoście asyncode.ai. Po `nginx -t` przeładowuje nginx, uruchamia zewnętrzny smoke HTTP i dopiero po odpowiedzi 200 JSON promuje build SPA. Smoke ma używać limitu czasu, wymagać `enabled: true`, HTTPS `baseUrl`, niepustego `websiteToken` i `no-store`, bez wypisywania konfiguracji. W razie nieudanego wydania przywrócić poprzednią konfigurację vhosta i build. Produkcyjny pomiar czasu do bąbelka opisuje `spec.md`.
