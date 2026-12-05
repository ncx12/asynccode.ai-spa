Plan wdrożenia: Integracja Google Tag Manager (GTM-PZK28L6G) — Vite + React SPA

Repo context i Code Graph (istotne moduły)
- index.html — jedyny HTML shell SPA, źródło do wstrzyknięcia snippetu.
- vite.config.ts — centralny plik konfiguracyjny (Pluginy: react(), staticRouteEntries()).
- src/lib/chatwoot.ts — niezależna integracja (aktywowana po consent); brak zmian, ryzyko regresji minimalne.
- tests/* — bogaty zestaw testów; brak aktualnie testów dot. GTM.

Decyzja architektoniczna
- Implementujemy wtyczkę Vite (transformIndexHtml) wstrzykującą oficjalny snippet GTM i fallback <noscript> warunkowo, zależnie od publicznej zmiennej środowiskowej VITE_GTM_CONTAINER_ID.
- Integrujemy plugin w vite.config.ts, ładując env przez loadEnv(mode, process.cwd(), '').
- Walidujemy ID przez /^GTM-[A-Z0-9]+$/i. Brak/nieprawidłowe ID => zero iniekcji (zero żądań do Google).
- Testujemy jednostkowo: zwracane tagi z transformIndexHtml oraz wykonanie inline scriptu (window.dataLayer zawiera event 'gtm.js').
- CSP: dostarczamy snippet Nginx/HTTP header do dokumentacji (deploy/nginx/csp-google.conf) oraz sekcję w README; brak zmian w kodzie runtime.

Promień zmian (blast radius)
- Zmiany w vite.config.ts (Hub dla buildu):
  - Dodanie importu loadEnv i nowego pluginu gtmTagManager(gtmId).
  - Zachowujemy istniejący plugin staticRouteEntries() i ustawienia preview.
  - Ryzyko: ewentualna regresja build/preview; mitigacja: testy jednostkowe pluginu + pełny pakiet testów projektu.

Kroki implementacji
1) Wtyczka gtmTagManager(gtmId?: string)
   - Eksport nazwany w vite.config.ts (ułatwienie testów) lub opcjonalnie wyodrębnienie do małego modułu (nie wymagane — utrzymujemy prostotę).
   - Hook transformIndexHtml zwracający:
     - headTags: inline <script> (bootstrap dataLayer + dynamiczny <script async src="https://www.googletagmanager.com/gtm.js?id=...">),
     - bodyTags (prepend): <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=..." height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>.
   - Działa tylko dla poprawnego gtmId; w przeciwnym wypadku zwraca brak tagów.

2) Integracja w vite.config.ts
   - Przejście na formę export default defineConfig(({ mode }) => ({ ... })) i odczyt env przez loadEnv.
   - Wstrzyknięcie pluginu do listy plugins obok react() i staticRouteEntries().

3) Testy jednostkowe (Vitest)
   - tests/gtm-injection.test.ts:
     - Import gtmTagManager z vite.config.ts i wywołanie plugin.transformIndexHtml z makietowym HTML.
     - Assercje: obecność 1) inline script z dataLayer/gtm.start, 2) poprawny src gtm.js?id=..., 3) fallback <noscript> iframe ns.html?id=....
     - Wykonanie treści inline scriptu w JSDOM (eval) i asercja: window.dataLayer[0].event === 'gtm.js'.
     - Scenariusz negatywny: brak/niepoprawny ID => brak tagów/zmian.

4) Dokumentacja i env
   - README: sekcja „Google Tag Manager (GTM) integration” z instrukcją i uwagami CSP.
   - deploy/nginx/csp-google.conf: przykładowy nagłówek CSP z dozwolonymi domenami: googletagmanager.com, google-analytics.com, region1.google-analytics.com (script/img/connect/frame-src odpowiednio).
   - .env.example: dodanie VITE_GTM_CONTAINER_ID= (zakomentowany przykład wartości).

Weryfikacja kryteriów akceptacji
- Z VITE_GTM_CONTAINER_ID=GTM-PZK28L6G:
  - Transform dodaje <script> i <noscript>; test sprawdza obecność i semantykę snippetu; ręcznie (poza zadaniami Dev) można potwierdzić request do gtm.js.
- Bez zmiennej:
  - Brak zmian; test „negatywny” przechodzi.
- CSP:
  - Dostarczone wzorce konfiguracyjne; brak naruszeń przy poprawnie skonfigurowanym serwerze/CDN.
- Chatwoot i reszta integracji: brak zmian w runtime; pełna paczka testów projektu musi przejść.

Uwagi bezpieczeństwa i prywatności
- Snippet GTM domyślnie tworzy window.dataLayer i ładuje gtm.js — bez ciasteczek dopóki tagi/konfig nie wymuszą trackingu; polityka zgód poza zakresem.

